import React, { useState, useRef, useEffect } from "react";
import GaugeChart from "react-gauge-chart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  Bar
} from "recharts";




import "./index.css";

const RealTimeChart = ({ vin: initialVin }) => {
  const [vin, setVin] = useState(initialVin || "");
  const [vinList, setVinList] = useState([]);
  const [data, setData] = useState([]);
  const [startDateTime, setStartDateTime] = useState("");
  const [endDateTime, setEndDateTime] = useState("");
  const [mode, setMode] = useState("realtime");
  const [details, setDetails] = useState(null); // null = loading, {} = no data
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  //  const [data, setData] = useState([]);
  const [showInAHChart, setShowInAHChart] = useState(false);

  // Fetch all VIN list once on mount
  useEffect(() => {
    async function fetchVinList() {
      try {
        const res = await fetch(`http://localhost/phpback/all_vinfetch.php`);
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();

        if (Array.isArray(json) && json.length > 0) {
          setVinList(json);
          if (!vin) setVin(json[0]); // json[0] is string VIN
        } else {
          setVinList([]);
          setVin("");
        }
      } catch (error) {
        console.error("Error fetching VIN list:", error);
      }
    }
    fetchVinList();
  }, []); // empty dependency to run once

  // Fetch vehicle basic info when VIN changes
  useEffect(() => {
    if (!vin) {
      setDetails(null);
      return;
    }
    setDetails(null); // loading state
    async function fetchBasicInfo() {
      try {
        const res = await fetch(
          `http://localhost/phpback/fetch_allvinmodeldtat.php?vin=${encodeURIComponent(vin)}`
        );
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();

        if (json.error) {
          setDetails({});
        } else {
          setDetails(json);
        }
      } catch (error) {
        console.error("Error fetching vehicle details:", error);
        setDetails({});
      }
    }
    fetchBasicInfo();
  }, [vin]);

  // Handle outside click for dropdown close
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch historical data
  const fetchHistoricalData = async () => {
    if (!startDateTime || !endDateTime || !vin) return;
    try {
      const start = encodeURIComponent(new Date(startDateTime).toISOString());
      const end = encodeURIComponent(new Date(endDateTime).toISOString());
      const res = await fetch(
        `http://localhost/phpback/timedataset.php?vin=${vin}&start=${start}&end=${end}`
      );
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      setData(Array.isArray(json) ? json.reverse() : []);
    } catch (err) {
      console.error("Error fetching historical data", err);
    }
  };




  

  // Fetch real-time data
const fetchRealtimeData = async () => {
    if (!vin) return;
    try {
      const res = await fetch(`http://localhost/phpback/real_timedata1.php`);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      setData(Array.isArray(json) ? json.reverse() : []);
    } catch (err) {
      console.error("Error fetching real-time data", err);
    }
  };
   useEffect(() => {
    const interval = setInterval(fetchRealtimeData, 5000);
    return () => clearInterval(interval);
  }, [vin]);

  // Auto-refresh real-time data every 5 seconds
  useEffect(() => {
    if (!vin) return;
    if (mode === "realtime") {
      fetchRealtimeData();
      const interval = setInterval(fetchRealtimeData, 5000);
      return () => clearInterval(interval);
    }
  }, [vin, mode]);

  // Latest data for gauges
  // const latest = data.length > 0 ? data[data.length - 1] : {};
  // const latest = data.length > 0 ? data[data.length - 1];
   const latest = data.length > 0 ? data[0] : {};


  const formatNumber = (val) =>
    val !== undefined && val !== null && !isNaN(val)
      ? Number(val).toFixed(3)
      : "N/A";

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const p = payload[0].payload;
      return (
        <div
          style={{
            background: "#007bff",
            color: "#fff",
            padding: "10px",
            borderRadius: "8px",
            fontSize: "0.85rem",
            lineHeight: "1.4",
          }}
        >
          <p>
            <strong>Time:</strong> {p.time || "N/A"}
          </p>
          <p>
            <strong>Current Consumption (A):</strong> {formatNumber(p.currentconsumption)}
          </p>
          <p>
            <strong>inAH:</strong> {formatNumber(p.inAH || p.inah)}
          </p>
          <p>
            <strong>inAH by Charger:</strong> {formatNumber(p.inAH_by_charger || p.inah_by_charger)}
          </p>
          <p>
            <strong>inAH by Regen:</strong> {formatNumber(p.inAH_by_regen || p.inah_by_regen)}
          </p>
          <p>
            <strong>outAH:</strong> {formatNumber(p.outAH || p.outah)}
          </p>
        </div>
      );
    }
    return null;
  };



  

  return (
    <div className="bg">
      <h1 className="header">RIVOT MOTORS COMMAND CENTER</h1>
      <div style={{ padding: "20px", fontFamily: "Arial" }}>

        {/* ==== VIN Selector and Vehicle Info at Top ==== */}
        <div style={{ marginBottom: "30px" }}>
          {/* VIN Dropdown */}
          <label style={{ color: "white", marginRight: "10px", fontWeight: "bold" }}>
            Select VIN:
          </label>
          <select
            value={vin}
            onChange={(e) => setVin(e.target.value)}
            style={{ padding: "6px", borderRadius: "6px" }}
          >
            <option value="">-- Select VIN --</option>
            {vinList.map((vinItem, idx) => (
              <option key={idx} value={vinItem}>
                {vinItem}
              </option>
            ))}
          </select>

          {/* Vehicle Info */}
          <div className="clint-discrip" style={{ marginTop: "20px", color: "#fff" }}>
            <p>
              <strong>Owner Name:</strong>{" "}
              {details === null
                ? "Loading..."
                : details.ownerName || details.ownername || "N/A"}
            </p>
            <p>
              <strong>Phone Number:</strong>{" "}
              {details === null
                ? "Loading..."
                : details.phoneNumber || details.phonenumber || "N/A"}
            </p>
            <p>
              <strong>Model:</strong> {details === null ? "Loading..." : details.model || "N/A"}
            </p>



            {/* More Details dropdown */}
            <div ref={dropdownRef} className={`model-dropdown ${open ? "show" : ""}`}>
              <button
                className="model-btn"
                onClick={() => setOpen((prev) => !prev)}
                style={{
                  marginTop: "10px",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  backgroundColor: "#007bff",
                  color: "white",
                  border: "none",
                }}
              >
                More Details
              </button>
              {open && (
                <div
                  className="model-dropdown-content"
                  style={{
                    marginTop: "10px",
                    backgroundColor: "#ebe1e1ff",
                    padding: "10px",
                    borderRadius: "8px",
                    color: '#fff',
                    textColor : '#fff',
                    background : '#e3d9d9ff'
                  }}
                >
                 <p>
                      <strong>Controller ID:</strong>{" "}
                      {details === null ? "Loading..." : details.controlerid || "N/A"}
                    </p>
                    <p>
                      <strong>Motor ID:</strong>{" "}
                      {details === null ? "Loading..." : details.motorid || "N/A"}
                    </p>
                    <p>
                      <strong>BMS ID:</strong>{" "}
                      {details === null ? "Loading..." : details.bmsid || "N/A"}
                    </p>
                    <p>
                      <strong>Ride OS Version:</strong>{" "}
                      {details === null ? "Loading..." : details.rideosversion || "N/A"}
                    </p>
                    <p>
                      <strong>Smart Key ID:</strong>{" "}
                      {details === null ? "Loading..." : details.smartkeyid || "N/A"}
                    </p>

                </div>
              )}
            </div>
          </div>
        </div>

        {/* Date & Time Pickers */}
        <div
          style={{
            display: "flex",
            gap: "20px",
            marginBottom: "20px",
            alignItems: "center",
            color: "#fff",
          }}
        >
          <div>
            <label>Start Date & Time:</label>
            <br />
            <input
              type="datetime-local"
              value={startDateTime}
              onChange={(e) => setStartDateTime(e.target.value)}
              disabled={mode === "realtime"}
              style={{ padding: "6px", borderRadius: "6px" }}
            />
          </div>
          <div>
            <label>End Date & Time:</label>
            <br />
            <input
              type="datetime-local"
              value={endDateTime}
              onChange={(e) => setEndDateTime(e.target.value)}
              disabled={mode === "realtime"}
              style={{ padding: "6px", borderRadius: "6px" }}
            />
          </div>
          <button
            onClick={() => {
              setMode("historical");
              fetchHistoricalData();
            }}
            style={{
              padding: "8px 16px",
              marginTop: "20px",
              background: "#007bff",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            History
          </button>
          {mode === "historical" && (
            <button
              onClick={() => setMode("realtime")}
              style={{
                padding: "8px 16px",
                marginTop: "20px",
                background: "#28a745",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Back to Real-Time
            </button>
          )}
        </div>

        {/* VIN Header */}
        <h2
          style={{
            background: "#222",
            color: "#fff",
            padding: "10px 20px",
            borderRadius: "10px",
            display: "inline-block",
            marginBottom: "20px",
          }}
        >
          VIN: {latest.vinNumber || vin} ({mode === "realtime" ? "Live" : "History"})
        </h2>





          <div style={{ color: "white" }}>
      {/* Toggle Button */}
      <div style={{ marginBottom: "10px" }}>
        <button
          onClick={() => setShowInAHChart(!showInAHChart)}
          style={{
            padding: "8px 15px",
            backgroundColor: "#1e90ff",
            border: "none",
            borderRadius: "5px",
            color: "white",
            cursor: "pointer"
          }}
        >
          {showInAHChart ? "Show Normal Charts" : "Show All inAH Graph"}
        </button>
      </div>

      {/* Chart Rendering */}
 <ResponsiveContainer width="100%" height={400}>
  {showInAHChart ? (
    // Multi-Line + Bar Chart for inAH data only
    <ComposedChart data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="time" tick={{ fontSize: 10 }} />
      <YAxis />
      <Tooltip
        formatter={(value, name) => [value, name]} // Only show name + value
        contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
        // Only include the 4 inAH keys in tooltip
        filterNull={false}
      />
      <Legend />

      {/* inAH */}
      <Bar dataKey="inah" barSize={20} fill="#ff4d4f" name="inAH" />
      <Line type="monotone" dataKey="inah" stroke="#ff0000" strokeWidth={2} name="inAH" />

      {/* inAH by Charger */}
      <Bar dataKey="inah_by_charger" barSize={20} fill="#52c41a" name="inAH by Charger" />
      <Line type="monotone" dataKey="inah_by_charger" stroke="#00b300" strokeWidth={2} name="inAH by Charger" />

      {/* inAH by Regen */}
      <Bar dataKey="inah_by_regen" barSize={20} fill="#1890ff" name="inAH by Regen" />
      <Line type="monotone" dataKey="inah_by_regen" stroke="#0050b3" strokeWidth={2} name="inAH by Regen" />

      {/* outAH */}
      <Bar dataKey="outah" barSize={20} fill="#fa8c16" name="outAH" />
      <Line type="monotone" dataKey="outah" stroke="#d46b08" strokeWidth={2} name="outAH" />
    </ComposedChart>
  ) : (
    // Your existing chart
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis
        dataKey="time"
        tick={{ fontSize: 10 }}
        tickFormatter={(t) => new Date(t).toLocaleString()}
      />
      <YAxis label={{ value: "Amps", angle: -90, position: "insideLeft" }} />
      <Tooltip content={<CustomTooltip />} />
      <Legend />
      <Line type="monotone" dataKey="currentconsumption" stroke="#ff7300" dot />
      <Line type="monotone" dataKey="inAH" stroke="#007bff" dot={false} />
      <Line type="monotone" dataKey="inAH_by_charger" stroke="#28a745" dot={false} />
      <Line type="monotone" dataKey="inAH_by_regen" stroke="#17a2b8" dot={false} />
      <Line type="monotone" dataKey="outAH" stroke="#dc3545" dot={false} />
    </LineChart>
  )}
</ResponsiveContainer>

    </div>
  

        {/* Chart
        <div style={{ marginBottom: 40 }}>
          <h3 style={{ color: "white" }}>Current Consumption (A) vs Time</h3>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 10 }}
                tickFormatter={(t) => new Date(t).toLocaleString()}
              />
              <YAxis label={{ value: "Amps", angle: -90, position: "insideLeft" }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="currentconsumption" stroke="#ff7300" dot />
              <Line type="monotone" dataKey="inAH" stroke="#007bff" dot={false} />
              <Line type="monotone" dataKey="inAH_by_charger" stroke="#28a745" dot={false} />
              <Line type="monotone" dataKey="inAH_by_regen" stroke="#17a2b8" dot={false} />
              <Line type="monotone" dataKey="outAH" stroke="#dc3545" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div> */}


        {/* Gauges */}
     <div
  style={{
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
    gap: "20px",
    textColor: "#000",
  }}
>
  {[
  { label: "SOC", key: "soc", unit: "%", max: 100 },
  { label: "APU SOC", key: "apusoc", unit: "%", max: 100 },
  { label: "Speed", key: "speed_kmph", unit: "km/h", max: 200 },
  { label: "Current Consumption", key: "currentconsumption", unit: "A", max: 300 },
  { label: "Battery Voltage", key: "batvoltage", unit: "V", max: 200 },
  { label: "Tire Pressure", key: "tirepressure", unit: "psi", max: 100 },
].map((g) => {
  const value = latest[g.key];
  let displayValue = "N/A";

  if (value !== undefined && value !== null) {
    if (["soc", "apusoc", "speed_kmph"].includes(g.key)) {
      displayValue = `${Math.round(value)} ${g.unit}`;
    } else if (
      ["currentconsumption", "batvoltage", "tirepressure"].includes(g.key)
    ) {
      const numVal = Number(value);
      displayValue = isNaN(numVal)
        ? "N/A"
        : `${numVal.toFixed(3)} ${g.unit}`;
    } else {
      displayValue = `${value} ${g.unit || ""}`.trim();
    }
  }

  return (
    <div
      key={g.key}
      style={{
        textAlign: "center",
        background: "#fdf3f3ff",
        padding: "10px",
        borderRadius: "15px",
        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
        color: "#000",
      }}
    >
      <h4>{g.label}</h4>
      <GaugeChart
        id={`gauge-${g.key}`}
        nrOfLevels={20}
        percent={(value || 0) / g.max}
        textColor="#000"
      />
      <p style={{ fontWeight: "bold", fontSize: "1.2em" }}>{displayValue}</p>
    </div>
  );
})}
          {/* Text Cards */}
                  {[
  { label: "Time", key: "time" },
  { label: "NTC", key: "ntc" },
  { label: "EV Power State", key: "ev_power_state" },
  { label: "Current Rider", key: "currentrider" },
  { label: "Location", key: "lat_long" },
  { label: "Controller MOS Temp", key: "controllermostemp", unit: "°C", max: 150 },
  { label: "Motor Temp", key: "motortemp", unit: "°C", max: 150 },
  { label: "BMS MOS Temp", key: "bmsmostemp", unit: "°C", max: 150 },
  { label: "Odo", key: "odo", source: "allvin" },
  { label: "Trip KM", key: "tripkm", source: "allvin" },
  { label: "Handle Lock State", key: "handlelockstate", source: "allvin" },
  { label: "Seat Lock State", key: "seatlockstate", source: "allvin" },
  { label: "Bms Mos States Rider", key: "bmsmosstates", source: "allvin" },
  { label: "ChargingState Rider", key: "chargingstate", source: "allvin" },
].map((t) => {
  const sourceData = t.source === "allvin" ? details : latest;
  let val = sourceData?.[t.key];

  const keysToFormat = ["controllermostemp", "motortemp", "bmsmostemp"];

  // Check for numeric and keys that require formatting
  if (keysToFormat.includes(t.key)) {
    const numVal = Number(val);
    if (!isNaN(numVal)) {
      val = numVal.toFixed(2);
    } else {
      val = "N/A";
    }
  } else {
    // For other keys, fallback if null/undefined/empty string
    if (val === null || val === undefined || val === "") {
      val = "N/A";
    }
  }

  return (
    <div
      key={t.key}
      style={{
        textAlign: "center",
        background: "#eee6e6ff",
        padding: "5px",
        borderRadius: "15px",
        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
        color: "#000",
      }}
    >
      <h4>{t.label}</h4>
      <p style={{ fontWeight: "bold", fontSize: "1.2em" }}>{val}</p>
    </div>
  );
})}
        </div>
      </div>
    </div>
  );
};

export default RealTimeChart;
