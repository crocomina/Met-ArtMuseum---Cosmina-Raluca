
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import Pagination from "../components/Pagination";

export default function Admin() {
  const [session, setSession] = useState(null);
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({
    id: "",
    title: "",
    artistDisplayName: "",
    department: "",
    classification: "",
    isPublicDomain: false,
    accessionYear: "",
    image: ""
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Obtains the current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    // Listens for login/logout events
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    fetchData();
    fetchTotal();
  }, [page, pageSize]);

  // If not logged in
  if (!session) {
    return (
      <div>
        <h2>Please log in.</h2>
        <p>Go to the <a href="/login">Login page</a> to access admin controls.</p>
      </div>
    );
  }

  async function fetchData() {
    setLoading(true);
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    const { data, error } = await supabase
      .from("data")
      .select("*")
      .order("id", { ascending: true })
      .range(from, to);
    if (error) console.error(error);
    else setRecords(data);
    setLoading(false);
  }

  async function fetchTotal() {
    const { count, error } = await supabase
      .from("data")
      .select("id", { count: "exact", head: true });
    if (!error && typeof count === "number") setTotal(count);
  }

  async function handleFile(e) {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => setForm({ ...form, image: reader.result });
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const newData = {
      title: form.title,
      artistDisplayName: form.artistDisplayName,
      department: form.department,
      classification: form.classification,
      isPublicDomain: form.isPublicDomain,
      accessionYear: form.accessionYear,
      image: form.image,
    };

    if (form.id) {
      await supabase.from("data").update({ data: newData }).eq("id", form.id);
    } else {
      await supabase.from("data").insert([{ data: newData }]);
    }

    setForm({
      id: "",
      title: "",
      artistDisplayName: "",
      department: "",
      classification: "",
      isPublicDomain: false,
      accessionYear: "",
      image: ""
    });
    fetchData();
  }

  async function handleDelete(id) {
    await supabase.from("data").delete().eq("id", id);
    fetchData();
  }

  return (
    <div>
      <h1>Admin Panel</h1>
      <p>Logged in as: {session.user.email}</p>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="ID (optional)"
          value={form.id}
          onChange={(e) => setForm({ ...form, id: e.target.value })}
        />
        <input
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <input
          placeholder="Artist"
          value={form.artistDisplayName}
          onChange={(e) => setForm({ ...form, artistDisplayName: e.target.value })}
        />
        <input
          placeholder="Department"
          value={form.department}
          onChange={(e) => setForm({ ...form, department: e.target.value })}
        />
        <input
          placeholder="Classification"
          value={form.classification}
          onChange={(e) => setForm({ ...form, classification: e.target.value })}
        />
        <label>
          Public Domain?
          <input
            type="checkbox"
            checked={form.isPublicDomain}
            onChange={(e) => setForm({ ...form, isPublicDomain: e.target.checked })}
          />
        </label>
        <input
          placeholder="Year"
          value={form.accessionYear}
          onChange={(e) => setForm({ ...form, accessionYear: e.target.value })}
        />
        <input type="file" onChange={handleFile} />
        {form.image && <img src={form.image} width="100" alt="Preview" />}
        <button type="submit">Save</button>
      </form>

      <h2>Existing Records</h2>
      {loading && <div>Loading...</div>}
      {!loading && records.length === 0 && <div>No records found.</div>}
      {!loading && records.map((r) => {
        // Handle missing or bad data
        let title = "(no title)";
        let canEdit = false;
        if (r.data && typeof r.data === "object") {
          title = r.data.title || "(no title)";
          canEdit = true;
        }
        return (
          <div key={r.id} style={{ marginBottom: 8, border: "1px solid #ccc", padding: 8 }}>
            <strong>{title}</strong> (ID: {r.id})
            {canEdit ? (
              <>
                <button onClick={() => setForm({ ...r.data, id: r.id })}>Edit</button>
                <button onClick={() => handleDelete(r.id)}>Delete</button>
              </>
            ) : (
              <span style={{ color: "red", marginLeft: 8 }}>
                Malformed or missing data
                <button onClick={() => handleDelete(r.id)} style={{ marginLeft: 8 }}>Delete</button>
              </span>
            )}
          </div>
        );
      })}
      <Pagination
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
      />
    </div>
  );
}
