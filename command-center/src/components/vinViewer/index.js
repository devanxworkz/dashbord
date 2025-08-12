import React, { useEffect, useState } from 'react';

const vinViewer = () => {
  const [vins, setVins] = useState([]);
  const [selectedVin, setSelectedVin] = useState('');
  const [vinDetails, setVinDetails] = useState(null);
  const [realtime1min, setRealtime1min] = useState([]);
  const [realtime1000ms, setRealtime1000ms] = useState([]);
  const [realtime500ms, setRealtime500ms] = useState([]);
  const [realtime100ms, setRealtime100ms] = useState([]);
  const [riders, setRiders] = useState([]);
  const [error100ms, setError100ms] = useState('');                     //const [refreshInterval, setRefreshInterval] = useState(0); 
  const [ridersError, setRidersError] = useState('');
  const [refreshInterval, setRefreshInterval] = useState(0); // in milliseconds

  // Fetch all VINs once on mount
  useEffect(() => {
    fetch("http://localhost/index.php")
      .then(res => res.json())
      .then(data => setVins(data))
      .catch(err => console.error("Failed to load VINs", err));
  }, []);

  const fetchAllVinData = (vin) => {
    if (!vin) return;

    fetch(`http://localhost/phpback/get_vin_details.php?vin=${vin}`)
      .then(res => res.json())
      .then(data => setVinDetails(data))
      .catch(() => setVinDetails(null));

    fetch(`http://localhost/phpback/get_realtime1min.php?vin=${vin}`)
      .then(res => res.json())
      .then(data => setRealtime1min(data))
      .catch(() => setRealtime1min([]));

    fetch(`http://localhost/phpback/get_realtime1000ms.php?vin=${vin}`)
      .then(res => res.json())
      .then(data => setRealtime1000ms(data))
      .catch(() => setRealtime1000ms([]));

    fetch(`http://localhost/phpback/get_realtime500ms.php?vin=${vin}`)
      .then(res => res.json())
      .then(data => setRealtime500ms(data))
      .catch(() => setRealtime500ms([]));

    fetch(`http://localhost/phpback/get_realtime100ms.php?vin=${vin}`)
      .then(res => res.text())
      .then(text => {
        try {
          const json = JSON.parse(text);
          if (json.error) {
            setError100ms(json.error);
            setRealtime100ms([]);
          } else {
            setRealtime100ms(json);
            setError100ms('');
          }
        } catch (err) {
          setError100ms('Invalid server response for 100ms');
          setRealtime100ms([]);
        }
      })
      .catch(() => {
        setError100ms('Failed to fetch 100ms data');
        setRealtime100ms([]);
      });

    fetch(`http://localhost/phpback/get_all_riders.php?vin=${vin}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setRiders(data);
          setRidersError('');
        } else {
          setRiders([]);
          setRidersError(data.error || 'Failed to load rider data');
        }
      })
      .catch(() => {
        setRiders([]);
        setRidersError('Failed to load rider data');
      });
  };

  const handleVinChange = (e) => {
    const vin = e.target.value;
    setSelectedVin(vin);
    fetchAllVinData(vin);
  };

  // Manual refresh button
  const handleManualRefresh = () => {
    if (selectedVin) {
      fetchAllVinData(selectedVin);
    }
  };

  // Auto-refresh logic
  useEffect(() => {
    if (!selectedVin || refreshInterval === 0) return;

    const intervalId = setInterval(() => {
      fetchAllVinData(selectedVin);
    }, refreshInterval);

    return () => clearInterval(intervalId);
                                                                                        
  }, [selectedVin, refreshInterval]);                                                                       
                                                                       

  return (
    
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h2>Select VIN</h2>
      <select value={selectedVin} onChange={handleVinChange}>
        <option value="">-- Select VIN --</option>
        {vins.map((vin, idx) => (
          <option key={idx} value={vin}>{vin}</option>
        ))}
      </select>

      <div style={{ marginTop: '10px' }}>
        <button onClick={handleManualRefresh}>Refresh</button>
        <label style={{ marginLeft: '20px' }}>Auto-refresh:</label>
        <select value={refreshInterval} onChange={(e) => setRefreshInterval(Number(e.target.value))}>
          <option value={0}>Off</option>
          <option value={1000}>Every 1s</option>
          <option value={5000}>Every 5s</option>
          <option value={10000}>Every 10s</option>
        </select>
      </div>

     {vinDetails && (
    <div style={{ marginTop: "20px", border: "1px solid #ccc", padding: "10px" }}>
    <h3>AllVIN Details</h3>
    <table border="1" cellPadding="10">
      
      <tbody>
        {Object.entries(vinDetails).map(([key, value]) => (
          <tr key={key}>
            <td><strong>{key}</strong></td>
            <td>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}

      {realtime1min.length > 0 && (
        <div style={{ marginTop: "20px", border: "1px solid #ccc", padding: "10px" }}>
          <h3>Realtime 1min Data</h3>
          <table border="1" cellPadding="10">
            <thead>
              <tr>
                <th>VINNUMBER</th>
                <th>SOC</th>
                <th>APUSOC</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {realtime1min.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.vinnumber}</td>
                  <td>{row.soc}</td>
                  <td>{row.apusoc}</td>
                  <td>{row.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {realtime1000ms.length > 0 && (
        <div style={{ marginTop: "20px", border: "1px solid #ccc", padding: "10px" }}>
          <h3>Realtime 1000ms Data</h3>
          <table border="1" cellPadding="10">
            <thead>
              <tr>
                <th>VINNUMBER</th>
                <th>EV Power State</th>
                <th>Tire Pressure</th>
                <th>Location</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {realtime1000ms.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.vinnumber}</td>
                  <td>{row.ev_power_state}</td>
                  <td>{row.tirepressure}</td>
                  <td>{row.location}</td>
                  <td>{row.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {realtime500ms.length > 0 && (
        <div style={{ marginTop: "20px", border: "1px solid #ccc", padding: "10px" }}>
          <h3>Realtime 500ms Data</h3>
          <table border="1" cellPadding="10">
            <thead>
              <tr>
                <th>VINNUMBER</th>
                <th>Current Consumption</th>
                <th>InAH</th>
                <th>InAH by Charger</th>
                <th>InAH by Regen</th>
                <th>OutAH</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {realtime500ms.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.vinnumber}</td>
                  <td>{row.currentconsumption}</td>
                  <td>{row.inah}</td>
                  <td>{row.inah_by_charger}</td>
                  <td>{row.inah_by_regen}</td>
                  <td>{row.outah}</td>
                  <td>{row.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {realtime100ms.length > 0 && (
        <div style={{ marginTop: "20px", border: "1px solid #ccc", padding: "10px" }}>
          <h3>Realtime 100ms Data</h3>
          {error100ms && <p style={{ color: 'red' }}>{error100ms}</p>}
          <table border="1" cellPadding="6">
            <thead>
              <tr>
                <th>VIN</th>
                <th>Speed (kmph)</th>
                <th>ControllerMosTemp</th>
                <th>MotorTemp</th>
                <th>BMSMosTemp</th>
                <th>NTC</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {realtime100ms.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.vinnumber}</td>
                  <td>{row.speed_kmph}</td>
                  <td>{row.controllermostemp}</td>
                  <td>{row.motortemp}</td>
                  <td>{row.bmsmostemp}</td>
                  <td>{row.ntc}</td>
                  <td>{row.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* {error100ms && realtime100ms.length === 0 && (
        <p style={{ color: 'red', marginTop: '10px' }}>{error100ms}</p>
      )} */}

   
      {riders.length > 0 && (
        <div style={{ marginTop: "20px", border: "1px solid #ccc", padding: "10px" }}>
          <h3>Registered Riders for {selectedVin}</h3>
          <table border="1" cellPadding="8">
            <thead>
              <tr>
                <th>Rider ID</th>
                <th>Name</th>
                <th>Gender</th>
                <th>Age</th>
                <th>Created At</th>
              </tr>
            </thead>
            <tbody>
              {riders.map((rider) => (
                <tr key={rider.id}>
                  <td>{rider.rider_id}</td>
                  <td>{rider.name}</td>
                  <td>{rider.gender}</td>
                  <td>{rider.age}</td>
                  <td>{rider.created_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* {ridersError && <p style={{ color: 'red' }}>{ridersError}</p>} */}

      
    </div>
  );
};

export default vinViewer;
