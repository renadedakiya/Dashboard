import { createContext, useContext, useEffect, useState } from "react";
import { productApi, userApi } from "../services/api";

const DashboardContext = createContext();

export const DashboardProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // UI States
  const [searchQuery, setSearchQuery] = useState("");
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("dashboard-theme") || "dark";
  });

  // Interactive Notification State
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      text: "New order received from John Doe ($124.99)",
      time: "5m ago",
      unread: true,
      type: "order",
    },
    {
      id: 2,
      text: "Stock warning: Slim Fit T-Shirts are below threshold (3 left)",
      time: "1h ago",
      unread: true,
      type: "warning",
    },
    {
      id: 3,
      text: "New user account created: Alice Vance",
      time: "3h ago",
      unread: false,
      type: "user",
    },
    {
      id: 4,
      text: "System update successfully deployed to v1.2.4",
      time: "1d ago",
      unread: false,
      type: "system",
    },
  ]);

  // Fetch Data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch Products and Users in parallel
      const [productsRes, usersRes] = await Promise.all([
        productApi.get("/products"),
        userApi.get("/users"),
      ]);

      const localProducts = localStorage.getItem("dashboard-products");
      if (localProducts) {
        setProducts(JSON.parse(localProducts));
      } else {
        setProducts(productsRes.data);
        localStorage.setItem("dashboard-products", JSON.stringify(productsRes.data));
      }

      // Add custom fields and apply requested names to make it a custom directory
      const customNames = ["Rena Dedakiya", "Drashti", "Shreya", "Dharmi", "Vidhi", "Aditi", "Disha", "Meet", "Man", "Kevin", "Fenil"];
      
      // Indian locations for the directory members
      const indianLocations = [
        { street: "S.G. Highway", suite: "401, Titanium Square", city: "Bardoli", zipcode: "380054" },
        { street: "Yagnik Road", suite: "Block B, Royal Palace", city: "Mumbai", zipcode: "360001" },
        { street: "Ghod Dod Road", suite: "Apt 12, Crystal Heights", city: "Surat", zipcode: "395007" },
        { street: "C.G. Road", suite: "Suite 502, Shivalik Plaza", city: "Ahmedabad", zipcode: "380009" },
        { street: "J.M. Road", suite: "Flat 4B, Shiv Sena Soc", city: "Pune", zipcode: "411004" },
        { street: "M.G. Road", suite: "Apt 101, Prestige Towers", city: "Valod", zipcode: "560001" },
        { street: "Linking Road", suite: "Flat 203, Sea Breeze", city: "Mumbai", zipcode: "400050" },
        { street: "Infocity", suite: "Building 3, IT Park", city: "Rajkot", zipcode: "382007" },
        { street: "Race Course Road", suite: "Apt 5, Silver Oak", city: "Valsad", zipcode: "360001" },
        { street: "Alkapuri", suite: "Suite 90, Landmark Tower", city: "Vadodara", zipcode: "390007" },
        { street: "Hitech City", suite: "Level 14, Cyber Towers", city: "Hyderabad", zipcode: "500081" }
      ];

      const enhancedUsers = usersRes.data.map((user, idx) => {
        const roles = ["Admin", "Manager", "Member"];
        const statuses = ["Active", "Active", "Suspended", "Idle"];
        const name = customNames[idx % customNames.length];
        const username = name.toLowerCase().replace(/\s+/g, "");
        const location = indianLocations[idx % indianLocations.length];
        return {
          ...user,
          name: name,
          username: username,
          email: `${username}@aetheros.com`,
          role: roles[idx % roles.length],
          status: statuses[idx % statuses.length],
          avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${username}`,
          address: {
            ...user.address,
            ...location
          },
          joinedDate: new Date(2025, 0, idx + 1).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
        };
      });

      setUsers(enhancedUsers);
    } catch (err) {
      setError("Failed to fetch dashboard data. Please check your internet connection.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Theme Toggler
  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("dashboard-theme", nextTheme);
  };

  // Local actions for demo purposes
  const addProduct = (newProduct) => {
    const productWithId = {
      ...newProduct,
      id: products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1,
      rating: { rate: 5.0, count: 1 },
    };
    const updatedProducts = [productWithId, ...products];
    setProducts(updatedProducts);
    localStorage.setItem("dashboard-products", JSON.stringify(updatedProducts));
    
    // Add notification
    addNotification({
      text: `Product "${newProduct.title}" has been successfully created`,
      type: "system",
    });
  };

  const deleteProduct = (id) => {
    const targetProduct = products.find((p) => p.id === id);
    const updatedProducts = products.filter((p) => p.id !== id);
    setProducts(updatedProducts);
    localStorage.setItem("dashboard-products", JSON.stringify(updatedProducts));
    
    if (targetProduct) {
      addNotification({
        text: `Product "${targetProduct.title}" has been deleted`,
        type: "warning",
      });
    }
  };

  const updateUserRole = (userId, newRole) => {
    setUsers(
      users.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
  };

  const updateUserStatus = (userId, newStatus) => {
    setUsers(
      users.map((u) => (u.id === userId ? { ...u, status: newStatus } : u))
    );
  };

  const addNotification = (notif) => {
    const newNotif = {
      id: Date.now(),
      text: notif.text,
      time: "Just now",
      unread: true,
      type: notif.type || "system",
    };
    setNotifications([newNotif, ...notifications]);
  };

  const markAllNotificationsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, unread: false })));
  };

  const clearNotification = (id) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  return (
    <DashboardContext.Provider
      value={{
        products,
        users,
        loading,
        error,
        searchQuery,
        setSearchQuery,
        theme,
        toggleTheme,
        notifications,
        addProduct,
        deleteProduct,
        updateUserRole,
        updateUserStatus,
        markAllNotificationsRead,
        clearNotification,
        refreshData: fetchData,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  return useContext(DashboardContext);
};
