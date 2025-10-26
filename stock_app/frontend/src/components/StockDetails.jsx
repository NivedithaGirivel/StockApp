import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  fetchStock,
  fetchHourlyPrices,
  fetchDailyPrices,
  fetchWeeklyPrices
} from '../api';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  ResponsiveContainer, Area
} from 'recharts';

function StockDetails() {
  const { id } = useParams();
  const [stock, setStock] = useState(null);
  const [error, setError] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [graphType, setGraphType] = useState("hourly");

  const formatTimeKey = (date) => {
    return `${date.getHours().toString().padStart(2, '0')}:00`;
  };

  const formatDateKey = (date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  const formatWeekKey = (date) => {
    const onejan = new Date(date.getFullYear(), 0, 1);
    const week = Math.ceil((((date - onejan) / 86400000) + onejan.getDay() + 1) / 7);
    return `Week ${week}`;
  };

  const getTimeKeys = (type) => {
    const now = new Date();
    let keys = [];
    for (let i = 0; i < 5; i++) {
      const d = new Date(now);
      if (type === "hourly") d.setHours(now.getHours() - i);
      else if (type === "daily") d.setDate(now.getDate() - i);
      else if (type === "weekly") d.setDate(now.getDate() - i * 7);

      if (type === "hourly") keys.push(formatTimeKey(d));
      else if (type === "daily") keys.push(formatDateKey(d));
      else if (type === "weekly") keys.push(formatWeekKey(d));
    }
    return keys.reverse(); // From oldest to latest
  };

  const mapDataToTimeKeys = (data, type) => {
    const keys = getTimeKeys(type);
    const mapped = {};
    data.forEach((item, index) => {
      if (index < keys.length) {
        mapped[keys[index]] = item.price;
      }
    });

    const formatted = keys.map((key) => ({
      time: key,
      price: mapped[key] ?? 0,
    }));
    return formatted;
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const fetchedStock = await fetchStock(id);
        setStock(fetchedStock);

        let data = [];
        if (graphType === "hourly") {
          data = await fetchHourlyPrices(fetchedStock.symbol);
        } else if (graphType === "daily") {
          data = await fetchDailyPrices(fetchedStock.symbol);
        } else if (graphType === "weekly") {
          data = await fetchWeeklyPrices(fetchedStock.symbol);
        }
        console.log(data);
        const mappedData = mapDataToTimeKeys([...data].reverse(), graphType);
        setChartData(mappedData);
        console.log(chartData)
      } catch (err) {
        setError("Failed to fetch details");
      }
    };

    loadData();

    // Simulate real-time updates every 10 seconds (can reduce to 2s)
    const interval = setInterval(loadData, 10000);

    return () => clearInterval(interval);
  }, [id, graphType]);

  if (error) return <p className="text-red-500">{error}</p>;
  if (!stock) return <p>Loading...</p>;

  const latestPrice = stock.history?.[0]?.price ?? 'N/A';

  return (
     
    <div className="bg-[#eaeeee] rounded shadow-md  m-20">
  <h2 className="text-2xl font-bold">{stock.companyName} ({stock.symbol.toUpperCase()})</h2>
  {/* <p className="text-gray-700 mt-2">Latest Price: <strong>${stock.price}</strong></p> */}

  {/* Dropdown and Chart Side-by-Side */}
  <div className="flex flex-row justify-between items-start mt-6">
    {/* Left Side: Dropdown and Label */}
    <div className="w-1/3">
      <div className="mb-4">
        <label className="mr-2 font-semibold">Select Graph Type:</label>
        <select
          value={graphType}
          onChange={(e) => setGraphType(e.target.value)}
          className="border px-2 py-1 rounded"
        >
          <option value="hourly">Hourly</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>
      </div>
      
    </div>

    {/* Right Side: Chart */}
    <div className="w-2/3">
    <h3 className="text-lg font-semibold mb-2 capitalize">{graphType} Price Chart</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis domain={['auto', 'auto']} />
          <Tooltip />
          <Area
            type="monotone"
            dataKey="price"
            stroke="#1E90FF"
            fill="#ADD8E6"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#1E90FF"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  </div>
</div>

  );
}

export default StockDetails;
