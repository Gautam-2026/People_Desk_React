import { useEffect, useState } from 'react';
import axios from 'axios';

export default function UserComponent() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        axios.get('https://dummyjson.com/users', { signal: controller.signal })
            .then((response) => setUsers(response.data.users))
            .catch((requestError) => {
                if (!axios.isCancel(requestError)) setError('Unable to load users. Please try again later.');
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, []);

    return (
        <section className="users-section" aria-labelledby="users-heading">
            <div className="directory-heading">
                <h2 id="users-heading">Users <span className="heading-count">{users.length}</span></h2>
            </div>
            {loading ? <p className="users-message" role="status">Loading users...</p> : error ? (
                <p className="users-message" role="alert">{error}</p>
            ) : users.length === 0 ? (
                <p className="users-message">No users found.</p>
            ) : (
                <ul className="users-list">
                    {users.map((user) => (
                        <li className="user-row" key={user.id}>
                            <span className="avatar user-avatar" aria-hidden="true">{user.firstName.charAt(0)}{user.image && <img className="avatar user-photo" src={user.image} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true; }} />}</span>
                            <div className="user-details">
                                <strong>{user.firstName} {user.lastName}</strong>
                                <span>{user.email}</span>
                            </div>
                            <span className="user-id">#{user.id}</span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}