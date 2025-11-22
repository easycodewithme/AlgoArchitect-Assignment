from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
import os
from typing import Dict, List, Optional

import httpx
from dotenv import load_dotenv
from pydantic import BaseModel, ValidationError


load_dotenv()


# Configuration
ALPHA_VANTAGE_API_KEY: str = os.getenv("ALPHA_VANTAGE_API_KEY", "demo")
ALPHA_VANTAGE_BASE_URL: str = os.getenv("ALPHA_VANTAGE_BASE_URL", "https://www.alphavantage.co")
ALLOWED_ORIGINS: List[str] = [origin.strip() for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")]


class CommodityDataPoint(BaseModel):
    """Single data point from the commodity index time series."""

    date: str
    value: str


class CommodityResponse(BaseModel):
    """Shape of the response returned to the frontend for the commodity index."""

    name: str
    interval: str
    unit: Optional[str] = None
    data: List[CommodityDataPoint]


app = FastAPI(title="Commodity Price Index API")


# Configure CORS using environment-driven configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["health"])
def read_root() -> Dict[str, str]:
    """Simple health endpoint used by the frontend and monitoring."""

    return {"message": "Welcome to the Commodity Price Index API"}


async def _fetch_commodities_from_provider() -> CommodityResponse:
    """Call Alpha Vantage (or another provider) and normalize the response.

    This function is kept separate from the FastAPI route handler to make it
    easier to test in isolation.
    """

    params = {
        "function": "ALL_COMMODITIES",
        "interval": "monthly",
        "apikey": ALPHA_VANTAGE_API_KEY,
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(f"{ALPHA_VANTAGE_BASE_URL}/query", params=params)
    except httpx.RequestError as exc:  # Network / DNS / timeout errors
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Error communicating with external commodity price provider.",
        ) from exc

    if response.status_code >= 500:
        # Upstream service has a server-side problem
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Commodity price provider is currently unavailable.",
        )

    if response.status_code >= 400:
        # Treat 4xx from upstream as bad gateway for the client
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unexpected response from commodity price provider (status {response.status_code}).",
        )

    raw_data = response.json()

    try:
        payload = CommodityResponse(
            name=raw_data["name"],
            interval=raw_data["interval"],
            unit=raw_data.get("unit"),
            data=raw_data["data"],
        )
    except (KeyError, ValidationError) as exc:
        # KeyError => missing required keys, ValidationError => wrong shapes/types
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unexpected data format received from commodity price provider.",
        ) from exc

    return payload


@app.get("/api/commodities", response_model=CommodityResponse, tags=["commodities"])
async def get_commodities() -> CommodityResponse:
    """Public API endpoint used by the frontend to get commodity index data."""

    return await _fetch_commodities_from_provider()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
