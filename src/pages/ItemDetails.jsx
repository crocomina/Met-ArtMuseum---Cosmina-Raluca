import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

export default function ItemDetails() {
  const { id } = useParams();
  const [record, setRecord] = useState(null);

  useEffect(() => {
    supabase.from("data").select("*").eq("id", id).single().then(({ data }) => {
      setRecord(data);
    });
  }, [id]);

  if (!record) return <p>Loading...</p>;

  const d = record.data;
  return (
    <div>
      <Link to="/">← Back</Link>
      <h1>{d.title}</h1>
      {d.image && <img src={d.image} width="300" />}
      <ul>
        <li>Artist: {d.artistDisplayName}</li>
        <li>Department: {d.department}</li>
        <li>Object: {d.objectName || d.classification}</li>
        <li>Public Domain: {d.isPublicDomain ? "Yes" : "No"}</li>
        <li>Year: {d.accessionYear || d.objectDate}</li>
      </ul>
    </div>
  );
}
