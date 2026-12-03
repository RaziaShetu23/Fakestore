import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getAllUsers } from "../Services/dashboardApi";
import "./UserDetails.css";

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const users = await getAllUsers();

        const selectedUser = users.find(
          (item) => Number(item.id) === Number(id)
        );

        setUser(selectedUser || null);
      } catch (error) {
        console.log("User details error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [id]);

  if (loading) {
    return <h3 className="details-loading">Loading user details...</h3>;
  }

  if (!user) {
    return (
      <div className="details-container">
        <h2>User not found!</h2>
        <button onClick={() => navigate("/", { state: { activeTab: "users" } })}>
          Back to Users
        </button>
      </div>
    );
  }

  return (
    <div className="details-container">

      <div className="details-header">
        <div>
          <h1>User Details</h1>
          <p>View complete information about this user.</p>
        </div>

        <button
          className="back-btn"
          onClick={() =>
            navigate("/", { state: { activeTab: "users" } })
          }
        >
          ← Back to Users
        </button>
      </div>

      <div className="user-details-card">

        <div className="user-details-profile">
          <div className="details-avatar">👤</div>

          <div>
            <h2>
              {user.name.firstname} {user.name.lastname}
            </h2>
            <p>@{user.username}</p>
          </div>
        </div>

        <div className="details-information">

          <h3>Personal Information</h3>

          <div className="details-grid">

            <div className="detail-item">
              <span>User ID</span>
              <strong>#{user.id}</strong>
            </div>

            <div className="detail-item">
              <span>First Name</span>
              <strong>{user.name.firstname}</strong>
            </div>

            <div className="detail-item">
              <span>Last Name</span>
              <strong>{user.name.lastname}</strong>
            </div>

            <div className="detail-item">
              <span>Username</span>
              <strong>{user.username}</strong>
            </div>

            <div className="detail-item">
              <span>Email Address</span>
              <strong>{user.email}</strong>
            </div>

            <div className="detail-item">
              <span>Phone Number</span>
              <strong>{user.phone}</strong>
            </div>

          </div>

          <h3>Address Information</h3>

          <div className="details-grid">

            <div className="detail-item">
              <span>City</span>
              <strong>{user.address?.city}</strong>
            </div>

            <div className="detail-item">
              <span>Street</span>
              <strong>{user.address?.street}</strong>
            </div>

            <div className="detail-item">
              <span>House Number</span>
              <strong>{user.address?.number}</strong>
            </div>

            <div className="detail-item">
              <span>Zip Code</span>
              <strong>{user.address?.zipcode}</strong>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default UserDetails;