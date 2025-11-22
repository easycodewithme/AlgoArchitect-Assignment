import React from 'react';

const Description = () => {
  return (
    <div className="mt-8 bg-gray-900 p-6 rounded-lg shadow-md border border-gray-700">
      <h2 className="text-xl font-bold mb-4 text-white">About This Data</h2>
      <div className="space-y-4">
        <p className="text-gray-300">
          The chart above displays the Global Price Index of All Commodities, which measures the average price changes of a basket of commodities over time.
          This index is widely used as an indicator of global economic activity and inflation trends.
        </p>
        <p className="text-gray-300">
          Use the interactive filters to explore different time periods, chart types, and data views. The percentage view shows relative changes over time,
          while the logarithmic view helps visualize exponential growth patterns.
        </p>
        <div className="bg-gray-800 p-4 rounded-lg mt-4">
          <h3 className="text-blue-400 font-medium mb-2">Data Insights:</h3>
          <ul className="list-disc pl-5 text-gray-300 space-y-1">
            <li>The index uses 2016 as the base year (2016=100)</li>
            <li>Monthly data allows for tracking short-term price fluctuations</li>
            <li>Major price spikes often correlate with global economic events</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Description;
