import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useParams,
  Navigate
} from "react-router-dom";

import {
  Home,
  Search,
  MapPin,
  Phone,
  MessageCircle,
  RefreshCw,
  ChevronLeft,
  LogOut,
  Pencil,
  Save,
  Plus,
  Trash2
} from "lucide-react";

import { supabase } from "./supabase";
import "./styles.css";


/* =========================
   NHÃN TRẠNG THÁI
========================= */

const labels = {
  trong: "Đang trống",
  sap_trong: "Sắp trống",
  da_thue: "Đã thuê",
  ngung: "Ngừng cho thuê"
};


/* =========================
   ĐỊNH DẠNG TIỀN
========================= */

const money = (v) =>
  v == null
    ? "Liên hệ"
    : new Intl.NumberFormat("vi-VN").format(v) + " đ/tháng";


/* =========================
   APP
========================= */

function App() {
  return (
    <BrowserRouter>

      <header>
        <div className="nav wrap">

          <Link to="/" className="brand">

            <span className="logo">
              <Home size={21} />
            </span>

            <span>
              <b>An Cư Lập Nghiệp 365</b>

              <small>
                Phòng trọ • Nhà ở • An cư
              </small>
            </span>

          </Link>

          <Link to="/admin" className="admin">
            Quản lý
          </Link>

        </div>
      </header>


      <Routes>

        <Route
          path="/"
          element={<Rooms />}
        />

        <Route
          path="/phong/:code"
          element={<Detail />}
        />

        <Route
          path="/admin"
          element={<Admin />}
        />

      </Routes>


      <footer>
        © {new Date().getFullYear()} An Cư Lập Nghiệp 365
      </footer>

    </BrowserRouter>
  );
}


/* =========================
   DANH SÁCH PHÒNG
========================= */

function Rooms() {

  const [rooms, setRooms] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");


  const load = async () => {

    setLoading(true);
    setErr("");

    const { data, error } = await supabase
      .from("rooms")
      .select("*")
      .order("code");


    if (error) {

      setErr(error.message);

    } else {

      setRooms(data || []);

    }

    setLoading(false);
  };


  useEffect(() => {
    load();
  }, []);


  const list = rooms.filter((r) =>
    `${r.code || ""} ${r.khu_vuc || ""} ${r.dia_chi || ""} ${r.loai_hinh || ""}`
      .toLowerCase()
      .includes(q.toLowerCase())
  );


  return (

    <main>

      <section className="hero">

        <div className="wrap">

          <div className="eyebrow">
            AN CƯ • LẬP NGHIỆP • 365
          </div>

          <h1>
            Tìm một nơi ở
            <br />
            <em>để an cư, để lập nghiệp.</em>
          </h1>

          <p>
            Thông tin phòng được quản lý tập trung
            và cập nhật theo từng căn.
          </p>


          <div className="search">

            <Search size={20} />

            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm mã phòng, khu vực, địa chỉ..."
            />

          </div>

        </div>

      </section>


      <section className="wrap content">

        <div className="tools">

          <b>
            Danh sách phòng
          </b>

          <button onClick={load}>
            <RefreshCw size={17} />
            Tải lại
          </button>

        </div>


        {loading && (
          <div className="state">
            Đang tải danh sách phòng…
          </div>
        )}


        {!loading && err && (

          <div className="error">

            {err}

            <br />

            <small>
              Kiểm tra quyền SELECT của bảng rooms.
            </small>

          </div>

        )}


        {!loading && !err && list.length === 0 && (

          <div className="state">
            Chưa có phòng phù hợp.
          </div>

        )}


        {!loading && !err && list.length > 0 && (

          <div className="grid">

            {list.map((r) => (
              <Card
                key={r.id}
                r={r}
              />
            ))}

          </div>

        )}

      </section>

    </main>
  );
}


/* =========================
   CARD PHÒNG
========================= */

function Card({ r }) {

  return (

    <Link
      className="card"
      to={"/phong/" + encodeURIComponent(r.code)}
    >

      <div className="photo">

        {(r.cover_image_path || r.image_paths?.[0]) ? (
  <img
    src={supabase.storage
      .from("room-images")
      .getPublicUrl(r.cover_image_path || r.image_paths[0]).data.publicUrl}
    alt={`Phòng ${r.code}`}
    style={{
      width: "100%",
      height: "100%",
      objectFit: "cover"
    }}
  />
) : (
  <Home size={38} />
)}

        <b>
          {r.code}
        </b>

      </div>


      <div className="body">

        <div className="line">

          <b>
            {r.code}
          </b>

          <span
            className={"badge " + r.trang_thai}
          >
            {labels[r.trang_thai] || r.trang_thai}
          </span>

        </div>


        <h3>
          {r.loai_hinh || "Phòng trọ"}
        </h3>


        <div className="muted">

          <MapPin size={15} />

          {r.dia_chi ||
            r.khu_vuc ||
            "Chưa cập nhật địa chỉ"}

        </div>


        <div className="facts">

          {r.dien_tich && (
            <span>
              {r.dien_tich} m²
            </span>
          )}

          {r.tang && (
            <span>
              Tầng {r.tang}
            </span>
          )}

        </div>


        <div className="price">
          {money(r.gia_thue)}
        </div>

      </div>

    </Link>
  );
}


/* =========================
   CHI TIẾT PHÒNG
========================= */

function Detail() {

  const { code } = useParams();
  const [r, setR] = useState(null);
  const [err, setErr] = useState("");
  const [selectedImage, setSelectedImage] = useState("");


  useEffect(() => {

    const load = async () => {

      const { data, error } = await supabase
        .from("rooms")
        .select("*")
        .eq("code", code)
        .maybeSingle();


      if (error) {
        setErr(error.message);
      } else {
        setR(data);
      }

    };

    load();

  }, [code]);


  if (err) {

    return (
      <div className="wrap state">
        {err}
      </div>
    );

  }


  if (!r) {

    return (
      <div className="wrap state">
        Đang tải…
      </div>
    );

  }


  return (

    <main className="wrap detail">

      <Link
        to="/"
        className="back"
      >
        <ChevronLeft size={18} />
        Danh sách phòng
      </Link>


      <div className="detailbox">

        <div className="detail-gallery">
        <div className="bigphoto" style={{ position: "relative" }}>

          {(r.cover_image_path || r.image_paths?.[0]) ? (
            <img
              src={supabase.storage
                .from("room-images")
                .getPublicUrl(selectedImage || r.cover_image_path || r.image_paths[0]).data.publicUrl}
              alt={`Phòng ${r.code}`}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                borderRadius: "12px"
              }}
            />
          ) : (
            <Home size={70} />
          )}

          <b>
            {r.code}
          </b>

        </div>

        {(r.image_paths || []).length > 0 && (
          <div
            className="room-thumbnails"
            style={{
              display: "flex",
              flexWrap: "nowrap",
              gap: "10px",
              overflowX: "auto",
              padding: "10px 2px",
              marginTop: "12px",
              width: "100%",
              boxSizing: "border-box"
            }}
          >
            {r.image_paths.map((path, index) => {
              const url = supabase.storage
                .from("room-images")
                .getPublicUrl(path).data.publicUrl;

              return (
                <button
                  key={path}
                  type="button"
                  onClick={() => setSelectedImage(path)}
                  aria-label={`Xem ảnh phòng ${index + 1}`}
                  style={{
                    flex: "0 0 auto",
                    border: "2px solid",
                    borderColor: selectedImage === path ? "#2563eb" : "transparent",
                    padding: 0,
                    borderRadius: "8px",
                    cursor: "pointer",
                    background: "transparent",
                    lineHeight: 0
                  }}
                >
                  <img
                    src={url}
                    alt={`Ảnh phòng ${index + 1}`}
                    style={{
                      width: "120px",
                      height: "90px",
                      objectFit: "cover",
                      borderRadius: "8px",
                      display: "block"
                    }}
                  />
                </button>
              );
            })}
          </div>
        )}
        </div>

        <div className="detail-info">

          <span
            className={"badge " + r.trang_thai}
          >
            {labels[r.trang_thai] || r.trang_thai}
          </span>


          <h1>
            {r.loai_hinh || "Phòng trọ"}
          </h1>


          <div className="muted">

            <MapPin size={18} />

            {r.dia_chi || r.khu_vuc}

          </div>


          <div className="detailprice">
            {money(r.gia_thue)}
          </div>


          <div className="facts big">

            {r.dien_tich && (

              <div>
                <small>Diện tích</small>
                <b>{r.dien_tich} m²</b>
              </div>

            )}


            {r.tang && (

              <div>
                <small>Tầng</small>
                <b>{r.tang}</b>
              </div>

            )}


            {r.tien_coc && (

              <div>
                <small>Tiền cọc</small>

                <b>
                  {new Intl.NumberFormat("vi-VN")
                    .format(r.tien_coc)}{" "}
                  d
                </b>

              </div>

            )}

          </div>


          {r.mo_ta && (

            <p className="desc">
              {r.mo_ta}
            </p>

          )}


          {r.noi_that && (

            <p>
              <b>Nội thất:</b>{" "}
              {r.noi_that}
            </p>

          )}


          <div className="actions">

            {r.so_dien_thoai && (

              <a
                href={"tel:" + r.so_dien_thoai}
              >
                <Phone size={18} />
                Gọi ngay
              </a>

            )}


            {r.so_zalo && (

              <a
                href={"https://zalo.me/" + r.so_zalo}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={18} />
                Zalo
              </a>

            )}

          </div>

        </div>

      </div>

    </main>
  );
}


/* =========================
   ADMIN
========================= */

function Admin() {

  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);


  useEffect(() => {

    let mounted = true;


    const checkUser = async () => {

      const {
        data: { user }
      } = await supabase.auth.getUser();


      if (mounted) {

        setUser(user);
        setChecking(false);

      }

    };


    checkUser();


    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {

        setUser(session?.user || null);
        setChecking(false);

      }
    );


    return () => {

      mounted = false;

      subscription.unsubscribe();

    };

  }, []);


  if (checking) {

    return (
      <main className="wrap adminpage">
        <div className="state">
          Đang kiểm tra đăng nhập…
        </div>
      </main>
    );

  }


  if (!user) {
    return <AdminLogin />;
  }


  return (
    <AdminManager
      user={user}
    />
  );
}


/* =========================
   ĐĂNG NHẬP
========================= */

function AdminLogin() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  const login = async (e) => {

    e.preventDefault();

    setLoading(true);
    setError("");


    const { error } =
      await supabase.auth.signInWithPassword({

        email: email.trim(),
        password

      });


    if (error) {

      setError(
        "Email hoặc mật khẩu không đúng."
      );

    }


    setLoading(false);

  };


  return (

    <main className="wrap adminpage">

      <h1>
        Đăng nhập quản lý
      </h1>

      <p>
        Chỉ tài khoản quản trị mới có thể
        cập nhật thông tin phòng.
      </p>


      <form
        onSubmit={login}
        className="admin-login"
      >

        <input
          type="email"
          placeholder="Email quản trị"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          required
        />


        <input
          type="password"
          placeholder="Mật khẩu"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          required
        />


        {error && (

          <div className="error">
            {error}
          </div>

        )}


        <button
          type="submit"
          disabled={loading}
        >

          {loading
            ? "Đang đăng nhập…"
            : "Đăng nhập"}

        </button>

      </form>

    </main>
  );
}


/* =========================
   QUẢN LÝ PHÒNG
========================= */


function RoomMediaManager({ room, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [videoUrl, setVideoUrl] = useState(room.video_url || "");
  const [photos, setPhotos] = useState(room.image_paths || []);

  const publicUrl = (path) => supabase.storage.from("room-images").getPublicUrl(path).data.publicUrl;

  const uploadPhotos = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setBusy(true); setNotice("");
    try {
      const uploaded = [];
      for (const file of files) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `rooms/${room.id}/${Date.now()}-${safeName}`;
        const { error } = await supabase.storage.from("room-images").upload(path, file, { upsert: false });
        if (error) throw error;
        uploaded.push(path);
      }
      const next = [...photos, ...uploaded];
      const cover = room.cover_image_path || next[0] || null;
      const { error } = await supabase.from("rooms").update({ image_paths: next, cover_image_path: cover }).eq("id", room.id);
      if (error) throw error;
      setPhotos(next); setNotice("Đã tải ảnh lên thành công."); onChanged?.();
    } catch (e) { setNotice("Lỗi tải ảnh: " + e.message); }
    finally { setBusy(false); event.target.value = ""; }
  };

  const chooseCover = async (path) => {
    const { error } = await supabase.from("rooms").update({ cover_image_path: path }).eq("id", room.id);
    setNotice(error ? "Lỗi: " + error.message : "Đã đổi ảnh đại diện.");
    if (!error) onChanged?.();
  };

  const removePhoto = async (path) => {
    if (!window.confirm("Bạn muốn xóa ảnh này?")) return;
    setBusy(true);
    try {
      const next = photos.filter(x => x !== path);
      const { error: storageError } = await supabase.storage.from("room-images").remove([path]);
      if (storageError) throw storageError;
      const cover = room.cover_image_path === path ? (next[0] || null) : room.cover_image_path;
      const { error } = await supabase.from("rooms").update({ image_paths: next, cover_image_path: cover }).eq("id", room.id);
      if (error) throw error;
      setPhotos(next); setNotice("Đã xóa ảnh."); onChanged?.();
    } catch (e) { setNotice("Lỗi xóa ảnh: " + e.message); }
    finally { setBusy(false); }
  };

  const saveVideo = async () => {
    setBusy(true);
    const { error } = await supabase.from("rooms").update({ video_url: videoUrl || null }).eq("id", room.id);
    setNotice(error ? "Lỗi lưu video: " + error.message : "Đã lưu liên kết video.");
    setBusy(false); if (!error) onChanged?.();
  };

  return <section style={{ margin: "12px 0 20px", padding: 14, border: "1px solid #d8e2dc", borderRadius: 10, background: "#f8fbf9" }}>
    <h3 style={{ margin: "0 0 10px" }}>Hình ảnh & video – {room.code}</h3>
    <label style={{ display: "inline-block", padding: "9px 12px", background: "#166534", color: "white", borderRadius: 8, cursor: "pointer" }}>
      {busy ? "Đang xử lý..." : "+ Tải hình ảnh lên"}
      <input type="file" accept="image/*" multiple disabled={busy} onChange={uploadPhotos} style={{ display: "none" }} />
    </label>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
      {photos.map(path => <div key={path} style={{ width: 130 }}>
        <img src={publicUrl(path)} alt="Ảnh phòng" style={{ width: 130, height: 90, objectFit: "cover", borderRadius: 8 }} />
        <button type="button" onClick={() => chooseCover(path)} style={{ display: "block", marginTop: 5, width: "100%" }}>Đặt ảnh đại diện</button>
        <button type="button" onClick={() => removePhoto(path)} style={{ display: "block", marginTop: 4, width: "100%", color: "#b91c1c" }}>Xóa ảnh</button>
      </div>)}
    </div>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
      <input value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder="Dán liên kết video YouTube" style={{ flex: "1 1 260px", padding: 9 }} />
      <button type="button" onClick={saveVideo} disabled={busy}>Lưu liên kết video</button>
    </div>
    {notice && <p style={{ marginBottom: 0 }}>{notice}</p>}
  </section>;
}

function AdminManager({ user }) {

  const [rooms, setRooms] = useState([]);

  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);

  const [msg, setMsg] = useState("");

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);


  /* =========================
     TẢI PHÒNG
  ========================= */

  const load = async () => {

    setLoading(true);

    setError("");

    const { data, error } =
      await supabase
        .from("rooms")
        .select("*")
        .order("code");


    if (error) {

      setError(error.message);

    } else {

      setRooms(data || []);

    }

    setLoading(false);
  };


  useEffect(() => {
    load();
  }, []);


  /* =========================
     BẤM SỬA
  ========================= */

  const emptyRoom = () => ({
    code: "", khu_vuc: "", dia_chi: "", loai_hinh: "Phòng trọ",
    gia_thue: "", tien_coc: "", dien_tich: "", tang: "",
    mo_ta: "", noi_that: "", so_dien_thoai: "", so_zalo: "",
    trang_thai: "trong"
  });

  const addRoom = () => {
    setEditing(emptyRoom());
    setCreating(true);
    setMsg("");
    setError("");
  };

  const editRoom = (room) => {
    setEditing({ ...room });
    setCreating(false);
    setMsg("");
    setError("");
  };

  const deleteRoom = async (room) => {
    if (!window.confirm(`Bạn chắc chắn muốn xóa phòng ${room.code}? Thao tác này không thể hoàn tác.`)) return;
    setError("");
    setMsg("");
    const { error } = await supabase.from("rooms").delete().eq("id", room.id);
    if (error) {
      setError("Không xóa được phòng: " + error.message);
      return;
    }
    setMsg("Đã xóa phòng " + room.code);
    await load();
  };


  /* =========================
     THAY ĐỔI FIELD
  ========================= */

  const changeField = (field, value) => {

    setEditing((old) => ({
      ...old,
      [field]: value
    }));

  };


  /* =========================
     LUU SUPABASE
  ========================= */

  const saveRoom = async () => {

    if (!editing) return;


    setSaving(true);
    setMsg("");
    setError("");


    const updateData = {

      code: editing.code || null,

      khu_vuc:
        editing.khu_vuc || null,

      dia_chi:
        editing.dia_chi || null,

      loai_hinh:
        editing.loai_hinh || null,

      gia_thue:
        editing.gia_thue !== "" &&
        editing.gia_thue != null
          ? Number(editing.gia_thue)
          : null,

      tien_coc:
        editing.tien_coc !== "" &&
        editing.tien_coc != null
          ? Number(editing.tien_coc)
          : null,

      dien_tich:
        editing.dien_tich !== "" &&
        editing.dien_tich != null
          ? Number(editing.dien_tich)
          : null,

      tang:
        editing.tang !== "" &&
        editing.tang != null
          ? Number(editing.tang)
          : null,

      mo_ta:
        editing.mo_ta || null,

      noi_that:
        editing.noi_that || null,

      so_dien_thoai:
        editing.so_dien_thoai || null,

      so_zalo:
        editing.so_zalo || null,

      trang_thai:
        editing.trang_thai || "trong"
    };


    let result;
    if (creating) {
      result = await supabase.from("rooms").insert([updateData]).select().single();
    } else {
      result = await supabase.from("rooms").update(updateData)
        .eq("id", editing.id).select().single();
    }
    const { data, error } = result;


    setSaving(false);


    if (error) {

      console.error(error);

      setError(
        "Không lưu được: " + error.message
      );

      return;
    }


    console.log("Đã luu:", data);


    setMsg(
      creating
        ? "Đã thêm phòng " + editing.code
        : "Đã lưu thông tin phòng " + editing.code
    );

    setEditing(null);
    setCreating(false);


    await load();

  };


  /* =========================
     ĐANG XUẤT
  ========================= */

  const logout = async () => {

    await supabase.auth.signOut();

  };


  /* =========================
     GIAO DIỆN
  ========================= */

  return (

    <main className="wrap adminpage">

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "15px",
          marginBottom: "20px"
        }}
      >

        <div>

          <h1>
            Quản lý phòng
          </h1>

          <p>
            Đang đăng nhập:{" "}
            <b>
              {user.email}
            </b>
          </p>

        </div>


        <button
          onClick={logout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "9px 12px"
          }}
        >

          <LogOut size={17} />

          Đang xuất

        </button>

      </div>


      {msg && (

        <div
          style={{
            background: "#e5f6e9",
            color: "#147332",
            border: "1px solid #c9e8cf",
            padding: "14px",
            borderRadius: "10px",
            marginBottom: "15px"
          }}
        >
          {msg}
        </div>

      )}


      {error && (

        <div className="error">
          {error}
        </div>

      )}


      {loading && (

        <div className="state">
          Đang tải danh sách phòng…
        </div>

      )}


      {!loading && !editing && (
        <>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
          <b>Tổng số phòng: {rooms.length}</b>
          <button type="button" onClick={addRoom}
            style={{ display: "flex", alignItems: "center", gap: "7px", background: "#166534", color: "#fff", padding: "11px 15px", border: 0, borderRadius: "10px", fontWeight: "bold" }}>
            <Plus size={18} /> Thêm phòng mới
          </button>
        </div>

        <div className="table">

          {rooms.length === 0 ? (

            <div className="state">
              Chưa có phòng.
            </div>

          ) : (

            rooms.map((r) => (

              <div key={r.id}>
              <div
                className="tr"
              >

                <div>

                  <b>
                    {r.code}
                  </b>

                  <small>
                    {r.dia_chi ||
                      r.khu_vuc ||
                      "Chưa có địa chỉ"}
                  </small>

                </div>


                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}
                >

                  <span
                    className={
                      "badge " +
                      r.trang_thai
                    }
                  >
                    {labels[r.trang_thai] ||
                      r.trang_thai}
                  </span>


                  <button type="button" onClick={() => editRoom(r)}
                    style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                    <Pencil size={15} /> Sửa
                  </button>
                  <button type="button" onClick={() => deleteRoom(r)}
                    style={{ display: "flex", alignItems: "center", gap: "5px", color: "#b91c1c" }}>
                    <Trash2 size={15} /> Xóa
                  </button>

                </div>

              </div>
              <RoomMediaManager room={r} onChanged={load} />
              </div>

            ))

          )}

        </div>
        </>
      )}


      {/* =========================
          FORM SỬA
      ========================= */}

      {editing && (

        <div
          className="editbox"
          style={{
            background: "#fff",
            border: "1px solid #e1e6e1",
            borderRadius: "16px",
            padding: "22px"
          }}
        >

          <h2>
            {creating ? "Thêm phòng mới" : `Sửa phòng ${editing.code}`}
          </h2>


          <label>
            Mã phòng

            <input
              value={editing.code || ""}
              onChange={(e) =>
                changeField(
                  "code",
                  e.target.value
                )
              }
            />

          </label>


          <label>
            Khu vực

            <input
              value={editing.khu_vuc || ""}
              onChange={(e) =>
                changeField(
                  "khu_vuc",
                  e.target.value
                )
              }
            />

          </label>


          <label>
            Địa chỉ

            <input
              value={editing.dia_chi || ""}
              onChange={(e) =>
                changeField(
                  "dia_chi",
                  e.target.value
                )
              }
            />

          </label>


          <label>
            Loại hình

            <input
              value={editing.loai_hinh || ""}
              onChange={(e) =>
                changeField(
                  "loai_hinh",
                  e.target.value
                )
              }
            />

          </label>


          <label>
            Giá thuê

            <input
              type="number"
              value={editing.gia_thue ?? ""}
              onChange={(e) =>
                changeField(
                  "gia_thue",
                  e.target.value
                )
              }
            />

          </label>


          <label>
            Tiền cọc

            <input
              type="number"
              value={editing.tien_coc ?? ""}
              onChange={(e) =>
                changeField(
                  "tien_coc",
                  e.target.value
                )
              }
            />

          </label>


          <label>
            Diện tích (m²)

            <input
              type="number"
              value={editing.dien_tich ?? ""}
              onChange={(e) =>
                changeField(
                  "dien_tich",
                  e.target.value
                )
              }
            />

          </label>


          <label>
            Tầng

            <input
              type="number"
              value={editing.tang ?? ""}
              onChange={(e) =>
                changeField(
                  "tang",
                  e.target.value
                )
              }
            />

          </label>


          <label>
            Nội thất

            <textarea
              value={editing.noi_that || ""}
              onChange={(e) =>
                changeField(
                  "noi_that",
                  e.target.value
                )
              }
            />

          </label>


          <label>
            Mô tả

            <textarea
              value={editing.mo_ta || ""}
              onChange={(e) =>
                changeField(
                  "mo_ta",
                  e.target.value
                )
              }
            />

          </label>


          <label>
            Số điện thoại

            <input
              value={
                editing.so_dien_thoai || ""
              }
              onChange={(e) =>
                changeField(
                  "so_dien_thoai",
                  e.target.value
                )
              }
            />

          </label>


          <label>
            Số Zalo

            <input
              value={editing.so_zalo || ""}
              onChange={(e) =>
                changeField(
                  "so_zalo",
                  e.target.value
                )
              }
            />

          </label>


          <label>
            Trạng thái

            <select
              value={
                editing.trang_thai || "trong"
              }
              onChange={(e) =>
                changeField(
                  "trang_thai",
                  e.target.value
                )
              }
            >

              <option value="trong">
                Đang trống
              </option>

              <option value="sap_trong">
                Sắp trống
              </option>

              <option value="da_thue">
                Đã thuê
              </option>

              <option value="ngung">
                Ngừng cho thuê
              </option>

            </select>

          </label>


          <div
            className="actions"
            style={{
              marginTop: "22px"
            }}
          >

            <button
              onClick={saveRoom}
              disabled={saving}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "7px",
                background: "#166534",
                color: "#fff",
                padding: "12px 16px",
                border: 0,
                borderRadius: "10px",
                fontWeight: "bold"
              }}
            >

              <Save size={18} />

              {saving
                ? "Đang lưu..."
                : "Lưu thay đổi"}

            </button>


            <button
              onClick={() => {
                setEditing(null);
                setCreating(false);
                setError("");
              }}
              disabled={saving}
            >
              Hủy
            </button>

          </div>

        </div>

      )}

    </main>
  );
}


/* =========================
   RENDER
========================= */

ReactDOM
  .createRoot(
    document.getElementById("root")
  )
  .render(<App />);
