import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import RecordCard from "../components/RecordCard";
import Pagination from "../components/Pagination";

export default function Home() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("All");
  const [classifications, setClassifications] = useState(["All", "Paintings", "Miniatures", "Drawings"]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(10000);

  useEffect(() => {
    fetchData();
  }, [page, pageSize, search, filter, classFilter]);

  async function fetchData() {
    setLoading(true);
    let query = supabase.from("data").select("*", { count: "exact" });

    // Public domain filter
    if (filter === "true")
      query = query.filter('data->>isPublicDomain', 'eq', 'true');
    else if (filter === "false")
      query = query.filter('data->>isPublicDomain', 'eq', 'false');

    // Classification filter
    if (classFilter !== "All") {
      query = query.filter('data->>classification', 'eq', classFilter);
    }

    // Search (only in title)
    if (search) {
      query = query.filter('data->>title', 'ilike', `%${search}%`);
    }

    // Pagination
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    console.log(`Fetching page ${page}, size ${pageSize}, from ${from} to ${to}, filter: ${classFilter}`);

    const { data, error, count } = await query
      .order("id", { ascending: true })
      .range(from, to);

    if (error) {
      console.error("fetchData error:", error);
    } else {
      setRecords(data);
      if (typeof count === "number") setTotal(count);
    }
    setLoading(false);
  }

  return (
    <div>
      <h1>Records</h1>

      <input
        type="text"
        placeholder="Search..."
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
      />

      <div>
        <button onClick={() => setFilter("all")}>All</button>
        <button onClick={() => setFilter("true")}>Public Domain</button>
        <button onClick={() => setFilter("false")}>Not Public</button>
      </div>

      <label>
        Classification:
        <select value={classFilter} onChange={(e) => { setClassFilter(e.target.value); setPage(1); }}>
          {classifications.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>

      <label>
        Items per page:
        <select value={pageSize} onChange={(e) => { setPageSize(+e.target.value); setPage(1); }}>
          {[5, 10, 20, 50].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>

      {loading ? (
        <p>Loading...</p>
      ) : records.length === 0 ? (
        <p>Nothing found</p>
      ) : (
        <div>
          {records.map((r) => (
            <RecordCard key={r.id} record={r} />
          ))}
        </div>
      )}

      <Pagination
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
      />
    </div>
  );
}
