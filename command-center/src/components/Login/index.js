import React, { useEffect, useState } from 'react';
import ReactSpeedometer from 'react-d3-speedometer';

const AllVinDashboard = ({ vin }) => {
  const [data, setData] = useState(null);

  const fetchData = async () => {
    try {
      const res = await fetch(`http://localhost/phpback/get_allvin.php?vin=VIN1001`);
      const json = await res.json();
      if (json.length > 0) {
        setData(json[0]);
      }
    } catch (err) {
      console.error("Failed to fetch VIN data:", err);
    }
  };

  // useEffect(() => {
  //   fetchData();
  //   const interval = setInterval(fetchData, 10000);
  //   return () => clearInterval(interval);
  // }, [vin]);

  if (!data) return <div style={{ color: '#fff' }}>Loading...</div>;

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>RIVOT - {data.model} ({data.vinnumber})</h2>
      <p style={styles.subtitle}>Owner: {data.ownername} | Phone: {data.phonenumber}</p>
      <p style={styles.subtitle}>Controller: {data.controlerid} | Motor: {data.motorid} | BMS: {data.bmsid}</p>
      <p style={styles.subtitle}>RideOS: {data.rideosversion} | SmartKey: {data.smartkeyid}</p>

      <div style={styles.grid}>
        <Gauge label="Odometer" value={parseFloat(data.odo)} max={100000} unit="km" />
        <Gauge label="Trip KM" value={parseFloat(data.tripkm)} max={100} unit="km" />
        <Gauge label="Charging" value={parseInt(data.chargingstate)} max={1} customLabels={["OFF", "ON"]} />
        <Gauge label="Handle Lock" value={parseInt(data.handlelockstate)} max={1} customLabels={["UNLOCKED", "LOCKED"]} />
        <Gauge label="Seat Lock" value={parseInt(data.seatlockstate)} max={1} customLabels={["UNLOCKED", "LOCKED"]} />
      </div>

      <div style={styles.details}>
        <p><strong>BMS MOS States:</strong> {data.bmsmosstates}</p>
        <p><strong>Riders:</strong> {data.riders}</p>
        <p><strong>Last Updated:</strong> {new Date(data.time).toLocaleString()}</p>
      </div>
    </div>
  );
};

const Gauge = ({ label, value, max, unit = '', customLabels }) => {
  const displayText = customLabels ? customLabels[Math.round(value)] : `${value} ${unit}`;
  return (
    <div style={styles.gauge}>
      <ReactSpeedometer
        maxValue={max}
        value={value}
        segments={5}
        needleColor="white"
        textColor="#fff"
        ringWidth={10}
        width={140}
        height={100}
        valueTextFontSize="18px"
        currentValueText={displayText}
        segmentColors={["#f00", "#f90", "#ff0", "#0f0", "#0f0"]}
      />
      <p style={styles.gaugeLabel}>{label}</p>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: '#1e1e2f',
    color: '#fff',
    padding: '20px',
    borderRadius: '12px',
    width: '95%',
    margin: 'auto',
    boxShadow: '0 0 10px rgba(0,0,0,0.6)',
  },
  title: {
    fontSize: '20px',
    marginBottom: '4px',
  },
  subtitle: {
    fontSize: '14px',
    color: '#aaa',
    marginBottom: '4px',
  },
  grid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '30px',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  gauge: {
    textAlign: 'center',
  },
  gaugeLabel: {
    color: '#ccc',
    marginTop: '-10px',
  },
  details: {
    fontSize: '14px',
    color: '#bbb',
  },
};

export default AllVinDashboard;
