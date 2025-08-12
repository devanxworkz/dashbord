import React, { useState, useEffect } from 'react';
import AllVinDetails from './AllVinDetails';
// import Realtime1MinData from './Realtime1MinData';

function Home() {
  const [vinList, setVinList] = useState([]);
  const [selectedVIN, setSelectedVIN] = useState("");

  useEffect(() => {
    fetch('http://localhost/get_vins.php')
      .then(res => res.json())
      .then(data => setVinList(data))
      .catch(err => console.error("Failed to load VIN list", err));
  }, []);

  return (
    <div>
      <h2>Select a VIN Number</h2>
      <select onChange={(e) => setSelectedVIN(e.target.value)} value={selectedVIN}>
        <option value="">-- Select VIN --</option>
        {vinList.map((vin, index) => (
          <option key={index} value={vin}>{vin}</option>
        ))}
      </select>

      {selectedVIN && (
        <>
          <AllVinDetails vin={selectedVIN} />
          <Realtime1MinData vin={selectedVIN} />
        </>
      )}
    </div>
  );
}

export default Home;
