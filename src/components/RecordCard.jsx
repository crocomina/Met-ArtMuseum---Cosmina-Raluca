import { Link } from "react-router-dom";

export default function RecordCard({ record }) {
  const data = record.data;
  return (
    <div style={{ border: "1px solid #ccc", margin: "10px", padding: "10px" }}>
      {data.image && <img src={data.image} width="100" />}
      <h3>{data.title}</h3>
      <p>Artist: {data.artistDisplayName}</p>
      <p>Dept: {data.department}</p>
      <p>Classification: {data.classification || data.objectName}</p>
      <Link to={`/item/${record.id}`}>View details</Link>
    </div>
  );
}
