"use client";

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import ClientOnly from './ClientOnly';

// Dynamically import ApexCharts to avoid SSR issues
const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

// Define time range options for filtering
type TimeRange = '1m' | '3m' | '6m' | '1y' | '2y' | '5y' | 'all';
type ChartType = 'area' | 'line' | 'bar' | 'candlestick';
type DataView = 'normal' | 'percentage' | 'logarithmic';

type FilterOption = {
  label: string;
  value: TimeRange;
};

const filterOptions: FilterOption[] = [
  { label: '1 Month', value: '1m' },
  { label: '3 Months', value: '3m' },
  { label: '6 Months', value: '6m' },
  { label: '1 Year', value: '1y' },
  { label: '2 Years', value: '2y' },
  { label: '5 Years', value: '5y' },
  { label: 'All Data', value: 'all' },
];

const chartTypeOptions = [
  { label: 'Area', value: 'area' },
  { label: 'Line', value: 'line' },
  { label: 'Bar', value: 'bar' },
];

const dataViewOptions = [
  { label: 'Normal', value: 'normal' },
  { label: 'Percentage', value: 'percentage' },
  { label: 'Logarithmic', value: 'logarithmic' },
];

interface DataPoint {
  date: string;
  value: string;
}

interface CommodityData {
  name: string;
  interval: string;
  unit: string;
  data: DataPoint[];
}

// Helper function to filter data based on time range
const filterDataByTimeRange = (data: DataPoint[], timeRange: TimeRange): DataPoint[] => {
  if (timeRange === 'all') return data;
  
  const now = new Date();
  let monthsToSubtract = 1;
  
  switch (timeRange) {
    case '3m':
      monthsToSubtract = 3;
      break;
    case '6m':
      monthsToSubtract = 6;
      break;
    case '1y':
      monthsToSubtract = 12;
      break;
    case '2y':
      monthsToSubtract = 24;
      break;
    case '5y':
      monthsToSubtract = 60;
      break;
    default:
      monthsToSubtract = 1;
  }
  
  const cutoffDate = new Date();
  cutoffDate.setMonth(now.getMonth() - monthsToSubtract);
  
  return data.filter(item => new Date(item.date) >= cutoffDate);
};

// Helper function to transform data based on view type
const transformDataByViewType = (data: DataPoint[], viewType: DataView): DataPoint[] => {
  // Always work only with numeric values and drop invalid entries like "."
  const numericData = data.filter((item) => {
    const v = parseFloat(item.value);
    return Number.isFinite(v);
  });

  if (viewType === 'normal') return numericData;
  
  // For percentage view, calculate percentage change from baseline value
  if (viewType === 'percentage' && numericData.length > 0) {
    const baseValue = parseFloat(numericData[numericData.length - 1].value);
    if (!Number.isFinite(baseValue) || baseValue === 0) return [];

    return numericData.map((item) => {
      const current = parseFloat(item.value);
      const pct = (current / baseValue - 1) * 100;
      return {
        date: item.date,
        value: pct.toFixed(2),
      };
    });
  }
  
  // For logarithmic view, take log of values
  if (viewType === 'logarithmic') {
    return numericData
      .filter((item) => {
        const v = parseFloat(item.value);
        return v > 0 && Number.isFinite(v);
      })
      .map((item) => ({
        date: item.date,
        value: Math.log10(parseFloat(item.value)).toFixed(4),
      }));
  }
  
  return numericData;
};

const CommodityChart = () => {
  const [commodityData, setCommodityData] = useState<CommodityData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>('6m');
  const [chartType, setChartType] = useState<ChartType>('area');
  const [dataView, setDataView] = useState<DataView>('normal');
  const [filteredData, setFilteredData] = useState<DataPoint[]>([]);
  const [retryCount, setRetryCount] = useState<number>(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:8000/api/commodities');
        
        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }
        
        const data = await response.json();
        setCommodityData(data);
        
        // Apply initial filtering
        if (data && data.data) {
          const filtered = filterDataByTimeRange(data.data, timeRange);
          const transformed = transformDataByViewType(filtered, dataView);
          setFilteredData(transformed);
        }
      } catch (err) {
        setError('Failed to fetch commodity data');
        console.error(err);
        
        // Retry logic - attempt up to 3 retries with exponential backoff
        if (retryCount < 3) {
          const timeout = Math.pow(2, retryCount) * 1000;
          setTimeout(() => {
            setRetryCount(prev => prev + 1);
          }, timeout);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [retryCount]);
  
  // Update filtered data when time range or data view changes
  useEffect(() => {
    if (commodityData && commodityData.data) {
      const filtered = filterDataByTimeRange(commodityData.data, timeRange);
      const transformed = transformDataByViewType(filtered, dataView);
      setFilteredData(transformed);
    }
  }, [timeRange, dataView, commodityData]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 bg-gray-900 p-6 rounded-lg shadow-md border border-gray-700">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-3"></div>
          <p className="text-gray-300">Loading chart data...</p>
        </div>
      </div>
    );
  }

  if (error || !commodityData) {
    return (
      <div className="flex justify-center items-center h-64 bg-gray-900 p-6 rounded-lg shadow-md border border-gray-700">
        <div className="flex flex-col items-center">
          <div className="text-red-500 text-xl mb-2">⚠️</div>
          <p className="text-red-400">{error || 'No data available'}</p>
          {retryCount < 3 && (
            <button 
              onClick={() => setRetryCount(prev => prev + 1)}
              className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
            >
              Retry
            </button>
          )}
        </div>
      </div>
    );
  }

  // Process data for ApexCharts
  const chartData = filteredData
    .map((item) => ({
      x: new Date(item.date).getTime(),
      y: parseFloat(item.value),
    }))
    // Filter out any NaN / non-finite values to keep ApexCharts stable
    .filter((point) => Number.isFinite(point.y))
    .reverse(); // Reverse to show oldest to newest

  const options: ApexCharts.ApexOptions = {
    chart: {
      id: 'commodity-chart',
      type: chartType as any,
      toolbar: {
        show: true,
        tools: {
          download: true,
          selection: true,
          zoom: true,
          zoomin: true,
          zoomout: true,
          pan: true,
          reset: true
        }
      },
      zoom: {
        enabled: true
      },
      background: '#111827', // Dark background
      foreColor: '#e5e7eb' // Light text
    },
    dataLabels: {
      enabled: false
    },
    stroke: {
      curve: 'smooth',
      width: 3,
      colors: ['#3b82f6'] // Blue line
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.7,
        opacityTo: 0.2,
        stops: [0, 90, 100],
        colorStops: [
          {
            offset: 0,
            color: '#3b82f6', // Blue gradient
            opacity: 0.4
          },
          {
            offset: 100,
            color: '#3b82f6',
            opacity: 0
          }
        ]
      }
    },
    grid: {
      borderColor: '#374151', // Dark grid lines
      strokeDashArray: 5,
      xaxis: {
        lines: {
          show: true
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      }
    },
    xaxis: {
      type: 'datetime',
      labels: {
        format: 'dd MMM',
        style: {
          colors: '#e5e7eb', // Light text
          fontSize: '12px'
        }
      },
      axisBorder: {
        show: false
      },
      axisTicks: {
        show: false
      }
    },
    yaxis: {
      labels: {
        formatter: function(value: number) {
          if (dataView === 'percentage') {
            return `${value.toFixed(2)}%`;
          } else if (dataView === 'logarithmic') {
            return `${value.toFixed(2)}`;
          }
          return value.toFixed(0);
        },
        style: {
          colors: '#e5e7eb', // Light text
          fontSize: '12px'
        }
      },
      title: {
        text: dataView === 'percentage' ? 'Change (%)' : 
             dataView === 'logarithmic' ? 'Log10 Scale' : 
             'Price Index',
        style: {
          color: '#e5e7eb'
        }
      }
    },
    tooltip: {
      theme: 'dark',
      x: {
        format: 'dd MMM yyyy'
      },
      y: {
        formatter: function(value: number) {
          if (dataView === 'percentage') {
            return `${value.toFixed(2)}%`;
          } else if (dataView === 'logarithmic') {
            return `${value.toFixed(4)}`;
          }
          return value.toFixed(2);
        },
        title: {
          formatter: () => dataView === 'percentage' ? 'Change:' : 
                           dataView === 'logarithmic' ? 'Log Value:' : 
                           'Price Index:'
        }
      },
      style: {
        fontSize: '12px',
        fontFamily: 'system-ui'
      }
    },
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'right',
      labels: {
        colors: '#e5e7eb' // Light text
      }
    },
    theme: {
      mode: 'dark'
    }
  };

  const series = [
    {
      name: 'Price Index',
      data: chartData
    }
  ];

  // Handle filter changes
  const handleTimeRangeChange = (value: TimeRange) => {
    setTimeRange(value);
  };

  const handleChartTypeChange = (value: ChartType) => {
    setChartType(value);
  };

  const handleDataViewChange = (value: DataView) => {
    setDataView(value);
  };

  return (
    <div className="bg-gray-900 p-6 rounded-lg shadow-md border border-gray-700">
      <div className="flex flex-col space-y-4 mb-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Global Price Index of All Commodities</h2>
          <div className="text-sm text-blue-400">{commodityData?.unit}</div>
        </div>
        
        {/* Filter Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Time Range Filter */}
          <div className="bg-gray-800 p-3 rounded-lg">
            <h3 className="text-sm text-gray-400 mb-2">Time Range</h3>
            <div className="flex flex-wrap gap-2">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleTimeRangeChange(option.value)}
                  className={`px-3 py-1 text-xs rounded-md transition-all ${timeRange === option.value 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          
          {/* Chart Type Filter */}
          <div className="bg-gray-800 p-3 rounded-lg">
            <h3 className="text-sm text-gray-400 mb-2">Chart Type</h3>
            <div className="flex flex-wrap gap-2">
              {chartTypeOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleChartTypeChange(option.value as ChartType)}
                  className={`px-3 py-1 text-xs rounded-md transition-all ${chartType === option.value 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          
          {/* Data View Filter */}
          <div className="bg-gray-800 p-3 rounded-lg">
            <h3 className="text-sm text-gray-400 mb-2">Data View</h3>
            <div className="flex flex-wrap gap-2">
              {dataViewOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleDataViewChange(option.value as DataView)}
                  className={`px-3 py-1 text-xs rounded-md transition-all ${dataView === option.value 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Chart Container */}
      <div className="h-96 bg-gray-800 rounded-lg p-4 border border-gray-700">
        <ClientOnly>
          {/* @ts-ignore - ApexCharts has type issues with Next.js */}
          <ReactApexChart 
            options={options} 
            series={series} 
            type={chartType} 
            height="100%" 
          />
        </ClientOnly>
      </div>
      
      {/* Data Info */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div className="bg-gray-800 p-3 rounded-lg">
          <p className="text-gray-400">Time Period: <span className="text-white font-medium">{filterOptions.find(o => o.value === timeRange)?.label}</span></p>
        </div>
        <div className="bg-gray-800 p-3 rounded-lg">
          <p className="text-gray-400">Data Points: <span className="text-white font-medium">{filteredData.length}</span></p>
        </div>
        <div className="bg-gray-800 p-3 rounded-lg">
          <p className="text-gray-400">Last Updated: <span className="text-white font-medium">{filteredData[0]?.date}</span></p>
        </div>
      </div>
    </div>
  );
};

export default CommodityChart;
