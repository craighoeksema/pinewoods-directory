"use client";

import { useState } from "react";

const SITE_PASSWORD = process.env.NEXT_PUBLIC_SITE_PASSWORD || "higgins";

export default function PasswordGate({ children }: { children: React.ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input === SITE_PASSWORD) {
      setAuthenticated(true);
      setError(false);
    } else {
      setError(true);
    }
  };

  if (authenticated) {
    return <>{children}</>;
  }

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen px-4"
      style={{ backgroundColor: "#404E3B" }}
    >
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1
            className="font-serif text-3xl font-bold mb-2"
            style={{ color: "#E6E6E6" }}
          >
            Pinewoods Association
          </h1>
          <p className="text-sm" style={{ color: "#BAC8B1" }}>
            Enter the password to view the directory
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="password"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setError(false);
              }}
              placeholder="Password"
              className="w-full px-4 py-3 rounded-lg text-gray-900 outline-none focus:ring-2"
              style={{ outlineColor: "#7B9669" }}
              autoFocus
            />
          </div>

          {error && (
            <p className="text-sm text-red-300 text-center">
              Incorrect password. Please try again.
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-lg font-semibold transition-colors"
            style={{
              backgroundColor: "#7B9669",
              color: "#ffffff",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "#6a8558")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "#7B9669")
            }
          >
            Enter
          </button>
        </form>
      </div>
    </div>
  );
}
