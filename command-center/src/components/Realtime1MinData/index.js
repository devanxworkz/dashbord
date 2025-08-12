import React, { useEffect, useState } from 'react';

function Realtime1MinViewer({ selectedVIN }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    if (selectedVIN) {
      fetch(`http://localhost/get_realtime1min.php?vin=${selectedVIN}`)
        .then(res => res.json())
        .then(data => setData(data))
        .catch(err => console.error("Error fetching data:", err));
    } else {
      setData(null);
    }
  }, [selectedVIN]);

  return (
    <div>
      {/* <h3>Realtime1Min Data</h3> */}
      {data ? (
        <table border="1" cellPadding="10">
          <tbody>
            {Object.entries(data).map(([key, value]) => (
              <tr key={key}>
                <td><strong>{key}</strong></td>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>Select a VIN to view data.</p>
      )}
    </div>
  );
}

export default Realtime1MinViewer;
