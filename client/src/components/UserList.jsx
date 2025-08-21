import { useEffect, useState } from "react";
import { getUsers, API_Base } from "../lib/api";



export default function UserList( ) {
    const [items, setitmes] = useState([]);
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [busy, setBusy] = useState(false);

    async function fetchPage({ p = 1, replace = false }) {
        setBusy(true);
        try {
            const res = await getUsers({ query, page: p, limit :8 });
            setPages(res.pages);
            setPage(res.page);
            setitmes(prev => {
                (replace ? res.data : [...prev, ...res.data]);
            });
        } finally {
            setBusy(false);
        }
    }

    function search() {
        setitmes([]);
        fetchPage({ p: 1, replace: true });
    }

    useEffect(() => {
        fetchPage({ p: 1, replace: true });
        const t = setInterval(() => {
            fetchPage({ p: 1, replace: true });
        }, 5000);
        return () => clearInterval(t);
    }, [query]);
    return (
        <div className="card">
           <h2>User List</h2>
           <div className="toolbar">
           <input className="search" placeholder="Search by name or email" value={query} onChange={e => setQuery(e.target.value)} />
           <button className="btn" onClick={search} disabled={busy}>Search</button>
           </div>
              <div className="list">
                {items.map(u => (
                     <div key={u._id} className="user">
                          <img src={u.avatar ? `${API_Base}${u.avatar}` : 'https://via.placeholder.com/150'} alt={u.fullname} />
                          <div className="info"><strong>{u.fullname}</strong>.{u.gender} <br />
                          </div>
                            <div className="info" style={{fontSize: "13px", color: "#666"}}>
                                <span>{u.email}</span><br />
                                <span>{u.phone}</span>
                     </div>
                        </div>
                ))}
                { items.length === 0 && !busy && <div className="empty">No users found</div>}
            </div>

            {page < pages && (
                <div className="load-more">
                    <button className="btn" onClick={() => fetchPage({ p: page + 1 })} disabled={busy}>Load More</button>
                </div>
            )}
        </div>
    );
}