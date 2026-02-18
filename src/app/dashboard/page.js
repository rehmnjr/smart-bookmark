// "use client";
// import { useEffect, useState } from "react";
// import { supabase } from "@/lib/supabase";

// export default function Dashboard() {
//   const [user, setUser] = useState(null);
//   const [title, setTitle] = useState("");
//   const [url, setUrl] = useState("");
//   const [bookmarks, setBookmarks] = useState([]);

//   useEffect(() => {
//     getUser();
//     fetchBookmarks();

//     const channel = supabase
//       .channel("bookmarks")
//       .on(
//         "postgres_changes",
//         { event: "*", schema: "public", table: "bookmarks" },
//         fetchBookmarks
//       )
//       .subscribe();

//     return () => supabase.removeChannel(channel);
//   }, []);

//   async function getUser() {
//     const { data } = await supabase.auth.getUser();
//     setUser(data.user);
//   }

//   async function fetchBookmarks() {
//     const { data } = await supabase
//       .from("bookmarks")
//       .select("*")
//       .order("created_at", { ascending: false });
//     setBookmarks(data || []);
//   }

//   async function addBookmark() {
//     if (!title || !url) return;
//     await supabase.from("bookmark")
// .insert({
//       title,
//       url,
//       user_id: user.id,
//     });
//     setTitle("");
//     setUrl("");
//   }

//   async function deleteBookmark(id) {
//     await supabase.from("bookmark")
// .delete().eq("id", id);
//   }

//   async function logout() {
//     await supabase.auth.signOut();
//     window.location.href = "/";
//   }

//   if (!user) return <div className="p-6">Loading...</div>;

//   return (
//     <div className="min-h-screen bg-slate-100">
//       <div className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
//         <h1 className="text-lg font-semibold">My Bookmarks</h1>
//         <button onClick={logout} className="text-red-500">
//           Logout
//         </button>
//       </div>

//       <div className="max-w-2xl mx-auto p-6">
//         <div className="bg-white rounded-lg shadow p-4 mb-6">
//           <div className="flex gap-2">
//             <input
//               placeholder="Title"
//               className="border rounded px-3 py-2 flex-1"
//               value={title}
//               onChange={(e) => setTitle(e.target.value)}
//             />
//             <input
//               placeholder="URL"
//               className="border rounded px-3 py-2 flex-1"
//               value={url}
//               onChange={(e) => setUrl(e.target.value)}
//             />
//             <button
//               onClick={addBookmark}
//               className="bg-blue-600 text-white px-4 rounded"
//             >
//               Add
//             </button>
//           </div>
//         </div>

//         <div className="space-y-3">
//           {bookmarks.length === 0 && (
//             <p className="text-gray-500 text-center">
//               No bookmarks yet. Add your first one.
//             </p>
//           )}

//           {bookmarks.map((b) => (
//             <div
//               key={b.id}
//               className="bg-white rounded-lg shadow p-4 flex justify-between items-center"
//             >
//               <div>
//                 <p className="font-medium">{b.title}</p>
//                 <a
//                   href={b.url}
//                   target="_blank"
//                   className="text-blue-500 text-sm"
//                 >
//                   {b.url}
//                 </a>
//               </div>
//               <button
//                 onClick={() => deleteBookmark(b.id)}
//                 className="text-red-500 text-sm"
//               >
//                 Delete
//               </button>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }
