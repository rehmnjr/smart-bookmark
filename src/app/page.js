"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [user, setUser] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

 useEffect(() => {
  async function init() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;

    setUser(data.user);
    fetchBookmarks(data.user.id);

    const channel = supabase
      .channel("bookmark-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookmark",
        },
        () => {
          fetchBookmarks(data.user.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  init();
}, []);


  async function checkUser() {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      setUser(data.user);
      fetchBookmarks(data.user.id);
      subscribeRealtime(data.user.id);
    }
  }

  async function signIn() {
    await supabase.auth.signInWithOAuth({ provider: "google" });
  }

  async function logout() {
    await supabase.auth.signOut();
    location.reload();
  }

  async function fetchBookmarks(uid) {
    const { data } = await supabase
      .from("bookmark")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false });
    setBookmarks(data || []);
  }

  async function addBookmark() {
    if (!title || !url) return;
    await supabase.from("bookmark").insert({
      title,
      url,
      user_id: user.id,
    });
    setTitle("");
    setUrl("");
  }

  async function deleteBookmark(id) {
    await supabase.from("bookmark").delete().eq("id", id);
  }


  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-black to-gray-800">
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 p-10 rounded-2xl text-center shadow-xl w-[400px]">
          <h1 className="text-3xl font-bold text-white mb-2">
            Smart Bookmark
          </h1>
          <p className="text-gray-300 mb-6">
            Save and access your links anywhere
          </p>
          <button
            onClick={signIn}
            className="w-full bg-white text-black py-3 rounded-lg font-semibold hover:bg-gray-200 transition"
          >
            Continue with Google
          </button>
          <p className="text-xs text-gray-400 mt-4">
            Secure login powered by Supabase
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white">
      <div className="flex justify-between items-center p-6 border-b border-white/10">
        <h2 className="text-xl font-semibold">My Bookmarks</h2>
        <button
          onClick={logout}
          className="text-red-400 hover:text-red-500"
        >
          Logout
        </button>
      </div>

      <div className="max-w-3xl mx-auto p-6">
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 p-5 rounded-xl flex gap-3 mb-6">
          <input
            className="flex-1 bg-transparent border border-white/20 rounded-lg px-4 py-2 outline-none"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            className="flex-1 bg-transparent border border-white/20 rounded-lg px-4 py-2 outline-none"
            placeholder="URL"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <button
            onClick={addBookmark}
            className="bg-blue-500 px-5 rounded-lg hover:bg-blue-600"
          >
            Add
          </button>
        </div>

        {bookmarks.length === 0 ? (
          <p className="text-center text-gray-400">
            No bookmarks yet. Add your first one.
          </p>
        ) : (
          <div className="space-y-3">
            {bookmarks.map((b) => (
              <div
                key={b.id}
                className="backdrop-blur-xl bg-white/10 border border-white/20 p-4 rounded-xl flex justify-between items-center"
              >
                <div>
                  <p className="font-semibold">{b.title}</p>
                  <a
                    href={b.url}
                    target="_blank"
                    className="text-blue-400 text-sm"
                  >
                    {b.url}
                  </a>
                </div>
                <button
                  onClick={() => deleteBookmark(b.id)}
                  className="text-red-400 hover:text-red-500"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
