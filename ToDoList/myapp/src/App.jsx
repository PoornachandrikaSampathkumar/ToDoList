import React, { useState, useEffect } from "react";

export default function App() {
  const [isLogin, setIsLogin] = useState(true);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPass, setShowPass] = useState(false);

  const [user, setUser] = useState(null);

  const [note, setNote] = useState("");
  const [notes, setNotes] = useState([]);

  const [editIndex, setEditIndex] = useState(null);

  useEffect(() => {
    setUsername("");
    setEmail("");
    setPassword("");
    setShowPass(false);
  }, [isLogin]);

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem("user");
      const parsedUser = rawUser ? JSON.parse(rawUser) : null;

      if (parsedUser?.email) {
        setUser(parsedUser);

        const rawNotes = localStorage.getItem(parsedUser.email);

        let parsedNotes = [];
        try {
          parsedNotes = JSON.parse(rawNotes || "[]");
        } catch {
          parsedNotes = [];
        }

        setNotes(Array.isArray(parsedNotes) ? parsedNotes : []);
      }
    } catch {
      setUser(null);
      setNotes([]);
    }
  }, []);

  const signup = () => {
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanUsername || !cleanEmail || !password) {
      alert("Fill all fields");
      return;
    }

    const users = JSON.parse(localStorage.getItem("users") || "[]");

    if (
      users.some(
        (u) => u.email.toLowerCase() === cleanEmail
      )
    ) {
      alert("User already exists");
      return;
    }

    users.push({
      username: cleanUsername,
      email: cleanEmail,
      password,
    });

    localStorage.setItem("users", JSON.stringify(users));

    alert("Account created!");
    setIsLogin(true);
  };

  const login = () => {
    const cleanEmail = email.trim().toLowerCase();

    const users = JSON.parse(localStorage.getItem("users") || "[]");

    const found = users.find(
      (u) =>
        u.email.toLowerCase() === cleanEmail &&
        u.password === password
    );

    if (!found) {
      alert("Invalid credentials");
      return;
    }

    localStorage.setItem("user", JSON.stringify(found));
    setUser(found);

    let savedNotes = [];

    try {
      savedNotes = JSON.parse(
        localStorage.getItem(found.email) || "[]"
      );
    } catch {
      savedNotes = [];
    }

    setNotes(Array.isArray(savedNotes) ? savedNotes : []);
  };

  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setNotes([]);
    setNote("");
    setEditIndex(null);
  };

  const saveNotes = (updated) => {
    setNotes(updated);

    if (user?.email) {
      localStorage.setItem(user.email, JSON.stringify(updated));
    }
  };

  const addOrUpdateNote = () => {
    if (!note.trim()) return;

    if (editIndex !== null) {
      const updated = [...notes];
      updated[editIndex].text = note;
      saveNotes(updated);
      setEditIndex(null);
    } else {
      saveNotes([
        ...notes,
        {
          text: note,
          done: false,
        },
      ]);
    }

    setNote("");
  };

  const deleteNote = (i) => {
    saveNotes(notes.filter((_, index) => index !== i));
  };

  const toggleDone = (i) => {
    const updated = [...notes];
    updated[i].done = !updated[i].done;
    saveNotes(updated);
  };

  const editNote = (i) => {
    setNote(notes[i].text);
    setEditIndex(i);
  };

  if (!user) {
    return (
      <div style={styles.center}>
        <div style={styles.card}>
          <h2>{isLogin ? "Login" : "Sign Up"}</h2>

          {!isLogin && (
            <input
              style={styles.input}
              placeholder="Username"
              value={username}
              onChange={(e) =>
                setUsername(e.target.value)
              }
            />
          )}

          <input
            style={styles.input}
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />

          <div style={{ position: "relative" }}>
            <input
              style={styles.input}
              type={showPass ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
            />

            <span
              style={styles.eye}
              onClick={() =>
                setShowPass(!showPass)
              }
            >
              {showPass ? "🌕" : "🌑"}
            </span>
          </div>

          <button
            style={styles.btn}
            onClick={isLogin ? login : signup}
          >
            {isLogin
              ? "Login"
              : "Create Account"}
          </button>

          <p
            style={styles.link}
            onClick={() =>
              setIsLogin(!isLogin)
            }
          >
            {isLogin
              ? "New user? Sign up"
              : "Already have account? Login"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.app}>
      <h2>Hi {user?.username} 👋</h2>

      <div style={styles.row}>
        <input
          style={{
            ...styles.input,
            width: "250px",
          }}
          value={note}
          onChange={(e) =>
            setNote(e.target.value)
          }
          placeholder="Write note..."
        />

        <button
          style={{
            ...styles.btn,
            width: "100px",
          }}
          onClick={addOrUpdateNote}
        >
          {editIndex !== null
            ? "Update ✏️"
            : "Add"}
        </button>
      </div>

      <div style={styles.container}>
        {notes.map((n, i) => (
          <div
            key={i}
            style={{
              ...styles.note,
              background: n.done
                ? "#e6ffe6"
                : "#fff",
            }}
          >
            <span
              style={{
                textDecoration: n.done
                  ? "line-through"
                  : "none",
                wordBreak: "break-word",
              }}
            >
              {n.text}
            </span>

            <div>
              <button
                style={styles.del}
                onClick={() =>
                  editNote(i)
                }
              >
                ✏️
              </button>

              <button
                style={styles.del}
                onClick={() =>
                  toggleDone(i)
                }
              >
                {n.done ? "✅" : "⬜"}
              </button>

              <button
                style={styles.del}
                onClick={() =>
                  deleteNote(i)
                }
              >
                ❌
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        style={styles.logout}
        onClick={logout}
      >
        Logout
      </button>
    </div>
  );
}

const styles = {
  app: {
    fontFamily: "Arial",
    textAlign: "center",
    padding: "20px",
  },

  center: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  card: {
    width: "320px",
    padding: "25px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
    borderRadius: "12px",
  },

  input: {
    width: "100%",
    padding: "12px",
    margin: "8px 0",
    borderRadius: "6px",
    border: "1px solid #ccc",
    boxSizing: "border-box",
  },

  btn: {
    padding: "12px",
    background: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold",
  },

  eye: {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    cursor: "pointer",
  },

  link: {
    color: "#007bff",
    cursor: "pointer",
    marginTop: "15px",
  },

  row: {
    display: "flex",
    justifyContent: "center",
    gap: "10px",
    marginBottom: "20px",
  },

  container: {
    maxWidth: "400px",
    margin: "auto",
  },

  note: {
    margin: "10px 0",
    padding: "12px",
    borderRadius: "8px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  del: {
    marginLeft: "5px",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    fontSize: "16px",
  },

  logout: {
    position: "fixed",
    bottom: "20px",
    right: "20px",
    padding: "10px 20px",
    background: "#333",
    color: "white",
    border: "none",
    borderRadius: "30px",
    cursor: "pointer",
  },
};