import { useState, useEffect } from "react";
import "./App.css";

function DrzewoKategorii({
    kategorie,
    rodzicId = null,
    wybraneIds = [],
    onWybierz,
    trybMulti = false,
}) {
    const [rozwiniete, setRozwiniete] = useState({});

    const dzieci = kategorie.filter((k) => k.id_kat_nadrz === rodzicId);
    if (dzieci.length === 0) return null;

    const przelaczRozwiniecie = (id, e) => {
        e.stopPropagation();
        setRozwiniete((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <ul
            style={{
                listStyle: "none",
                paddingLeft: rodzicId ? "18px" : "0",
                margin: "4px 0",
            }}
        >
            {dzieci.map((kat) => {
                const maDzieci = kategorie.some(
                    (k) => k.id_kat_nadrz === kat.id,
                );
                const czyOtwarte = !!rozwiniete[kat.id];
                const czyWybrana =
                    wybraneIds.includes(String(kat.id)) ||
                    wybraneIds.includes(kat.id);

                return (
                    <li key={kat.id} style={{ margin: "3px 0" }}>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                            }}
                        >
                            {/* Przycisk rozwijania (+ / -) */}
                            {maDzieci ? (
                                <span
                                    onClick={(e) =>
                                        przelaczRozwiniecie(kat.id, e)
                                    }
                                    style={{
                                        cursor: "pointer",
                                        userSelect: "none",
                                        width: "16px",
                                        display: "inline-block",
                                        textAlign: "center",
                                        fontWeight: "bold",
                                    }}
                                >
                                    {czyOtwarte ? "-" : "+"}
                                </span>
                            ) : (
                                <span
                                    style={{
                                        width: "16px",
                                        display: "inline-block",
                                    }}
                                />
                            )}

                            {trybMulti && (
                                <input
                                    type="checkbox"
                                    checked={czyWybrana}
                                    onChange={() => onWybierz(kat.id)}
                                />
                            )}

                            {/* Nazwa kategorii */}
                            <span
                                onClick={() => onWybierz(kat.id)}
                                style={{
                                    cursor: "pointer",
                                    padding: "2px 6px",
                                    borderRadius: "4px",
                                    backgroundColor:
                                        !trybMulti && czyWybrana
                                            ? "#2a7b76"
                                            : "transparent",
                                }}
                            >
                                {kat.nazwa}
                            </span>
                        </div>

                        {/* Rekurencyjne wywołanie dla podkategorii */}
                        {maDzieci && czyOtwarte && (
                            <DrzewoKategorii
                                kategorie={kategorie}
                                rodzicId={kat.id}
                                wybraneIds={wybraneIds}
                                onWybierz={onWybierz}
                                trybMulti={trybMulti}
                            />
                        )}
                    </li>
                );
            })}
        </ul>
    );
}

function App() {
    const [czyZalogowany, setCzyZalogowany] = useState(false);
    const [loginUzytkownika, setLoginUzytkownika] = useState("");
    const [haslo, setHaslo] = useState("");
    const [aktywnyEkran, setAktywnyEkran] = useState("dodaj");
    const [podgladZdjecia, setPodgladZdjecia] = useState(null);

    const [userId, setUserId] = useState(null);
    const [zdjecia, setZdjecia] = useState([]);
    const [kategorie, setKategorie] = useState([]);
    const [plik, setPlik] = useState(null);
    const [opis, setOpis] = useState("");
    const [dataWykonania, setDataWykonania] = useState("");
    const [rozdzielczosc, setRozdzielczosc] = useState("");
    const [wybraneKategorie, setWybraneKategorie] = useState([]);

    const [nowaKategoriaNazwa, setNowaKategoriaNazwa] = useState("");
    const [nowaKategoriaNadrzedna, setNowaKategoriaNadrzedna] = useState("");

    const [albumy, setAlbumy] = useState([]);
    const [uzytkownicy, setUzytkownicy] = useState([]);
    const [filtrAlbum, setFiltrAlbum] = useState("");

    const [wybraneAlbumy, setWybraneAlbumy] = useState([]);
    const [nowyAlbumNazwa, setNowyAlbumNazwa] = useState("");
    const [nowyAlbumUdostepnieni, setNowyAlbumUdostepnieni] = useState([]);

    const [filtrSlowo, setFiltrSlowo] = useState("");
    const [filtrDataOd, setFiltrDataOd] = useState("");
    const [filtrDataDo, setFiltrDataDo] = useState("");
    const [filtrKategoria, setFiltrKategoria] = useState("");

    const pobierzDane = async (czyReset = false) => {
        try {
            const params = new URLSearchParams();
            if (userId) params.append("uzytkownik", userId);

            if (!czyReset) {
                if (filtrSlowo) params.append("szukaj", filtrSlowo);
                if (filtrDataOd) params.append("data_od", filtrDataOd);
                if (filtrDataDo) params.append("data_do", filtrDataDo);
                if (filtrKategoria) params.append("kategoria", filtrKategoria);
                if (filtrAlbum) params.append("album", filtrAlbum);
            }
            const resZdjecia = await fetch(
                "http://localhost:8000/api/photos/?" + params.toString(),
            );
            const daneZdjecia = await resZdjecia.json();
            setZdjecia(daneZdjecia);

            const resKat = await fetch("http://localhost:8000/api/kategorie/");
            if (resKat.ok) {
                const daneKat = await resKat.json();
                setKategorie(daneKat);
            }

            if (userId) {
                const resAlb = await fetch(
                    "http://localhost:8000/api/albumy/?uzytkownik=" + userId,
                );
                if (resAlb.ok) setAlbumy(await resAlb.json());
            }
            const resUsers = await fetch(
                "http://localhost:8000/api/uzytkownicy/",
            );
            if (resUsers.ok) setUzytkownicy(await resUsers.json());
        } catch (err) {
            console.error("Błąd połączenia z API:", err);
        }
    };

    useEffect(() => {
        if (czyZalogowany) {
            pobierzDane();
        }
    }, [czyZalogowany, userId]);

    const obsluzDodawanieZdjecia = async (e) => {
        e.preventDefault();
        if (!plik) {
            alert("Wybierz plik zdjęcia!");
            return;
        }

        const formData = new FormData();
        formData.append("image", plik);
        formData.append("nazwa_pliku", plik.name.split(".")[0]);
        formData.append("opis", opis);
        formData.append("uzytkownik", userId);
        if (dataWykonania) formData.append("data_wykonania", dataWykonania);
        if (rozdzielczosc) formData.append("rozdzielczosc", rozdzielczosc);

        wybraneKategorie.forEach((katId) => {
            formData.append("kategorie", katId);
        });

        wybraneAlbumy.forEach((albId) => {
            formData.append("albumy", albId);
        });
        if (nowyAlbumNazwa.trim()) {
            formData.append("nowy_album_nazwa", nowyAlbumNazwa);
            nowyAlbumUdostepnieni.forEach((uid) => {
                formData.append("nowy_album_udostepnieni", uid);
            });
        }

        try {
            const response = await fetch("http://localhost:8000/api/photos/", {
                method: "POST",
                body: formData,
            });

            if (response.ok) {
                setPlik(null);
                setOpis("");
                setDataWykonania("");
                setRozdzielczosc("");
                setWybraneKategorie([]);
                setWybraneAlbumy([]);
                setNowyAlbumNazwa("");
                setNowyAlbumUdostepnieni([]);
                e.target.reset();
                pobierzDane();
            } else {
                const blad = await response.json();
                alert("Błąd zapisu: " + JSON.stringify(blad));
            }
        } catch (err) {
            console.error("Błąd wysyłania:", err);
        }
    };

    const obsluzDodawanieKategorii = async (e) => {
        e.preventDefault();
        if (!nowaKategoriaNazwa) {
            alert("Wpisz nazwę nowej kategorii!");
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:8000/api/kategorie/",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        nazwa: nowaKategoriaNazwa,
                        id_kat_nadrz: nowaKategoriaNadrzedna || null,
                    }),
                },
            );

            if (response.ok) {
                setNowaKategoriaNazwa("");
                setNowaKategoriaNadrzedna("");
                pobierzDane();
            } else {
                const blad = await response.json();
                alert("Błąd dodawania kategorii: " + JSON.stringify(blad));
            }
        } catch (err) {
            console.error("Błąd wysyłania:", err);
        }
    };

    const obsluzLogowanie = async (e) => {
        e.preventDefault();
        if (!loginUzytkownika.trim() || !haslo.trim()) {
            alert("Wpisz login i hasło!");
            return;
        }

        try {
            const res = await fetch("http://localhost:8000/api/logowanie/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: loginUzytkownika,
                    password: haslo,
                }),
            });
            const data = await res.json();

            if (res.ok) {
                setUserId(data.id);
                setCzyZalogowany(true);
            } else {
                alert(data.error || "Błąd logowania");
            }
        } catch (err) {
            console.error("Błąd logowania:", err);
        }
    };

    const obsluzRejestracje = async () => {
        if (!loginUzytkownika.trim() || !haslo.trim()) {
            alert("Wpisz login i hasło do rejestracji!");
            return;
        }

        try {
            const res = await fetch("http://localhost:8000/api/rejestracja/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: loginUzytkownika,
                    password: haslo,
                }),
            });
            const data = await res.json();

            if (res.ok) {
                alert("Konto utworzone! Możesz się teraz zalogować.");
            } else {
                alert(data.error || "Błąd rejestracji");
            }
        } catch (err) {
            console.error("Błąd rejestracji:", err);
        }
    };

    if (!czyZalogowany) {
        return (
            <div className="login-page">
                <form className="login-form" onSubmit={obsluzLogowanie}>
                    <h2>Logowanie do systemu</h2>

                    <label>Login:</label>
                    <input
                        type="text"
                        value={loginUzytkownika}
                        onChange={(e) => setLoginUzytkownika(e.target.value)}
                        placeholder="Wpisz login..."
                    />

                    <label>Hasło:</label>
                    <input
                        type="password"
                        value={haslo}
                        onChange={(e) => setHaslo(e.target.value)}
                        placeholder="Wpisz hasło..."
                    />

                    <button type="submit">Zaloguj się</button>
                    <button
                        type="button"
                        onClick={obsluzRejestracje}
                        style={{ marginTop: "8px" }}
                    >
                        Zarejestruj się
                    </button>
                </form>
            </div>
        );
    }

    return (
        <div className="app">
            <div className="header">
                <h1>System Zarządzania Kolekcją Zdjęć</h1>
                <div>
                    <span>
                        Zalogowany jako: <strong>{loginUzytkownika}</strong>
                    </span>
                    <button
                        onClick={() => {
                            setCzyZalogowany(false);
                            setUserId(null);
                            setHaslo("");
                            // setZdjecia([]);
                        }}
                    >
                        Wyloguj
                    </button>
                </div>
            </div>

            {/* NAWIGACJA */}
            <nav className="menu">
                <button
                    className={aktywnyEkran === "dodaj" ? "active" : ""}
                    onClick={() => setAktywnyEkran("dodaj")}
                >
                    Dodaj / Opisz Zdjęcie
                </button>
                <button
                    className={aktywnyEkran === "nosniki" ? "active" : ""}
                    onClick={() => setAktywnyEkran("nosniki")}
                >
                    Nośniki i Archiwizacja
                </button>
                <button
                    className={aktywnyEkran === "raport" ? "active" : ""}
                    onClick={() => setAktywnyEkran("raport")}
                >
                    Generuj Raport
                </button>
            </nav>

            {/* GALERIA + WYSZUKIWARKA */}
            <div className="sekcja">
                <h2>Przeglądanie i wyszukiwanie zdjęć</h2>

                <div className="wyszukiwarka">
                    <input
                        type="text"
                        placeholder="Słowo kluczowe w opisie..."
                        value={filtrSlowo}
                        onChange={(e) => setFiltrSlowo(e.target.value)}
                    />
                    <input
                        type="date"
                        value={filtrDataOd}
                        onChange={(e) => setFiltrDataOd(e.target.value)}
                    />{" "}
                    do{" "}
                    <input
                        type="date"
                        value={filtrDataDo}
                        onChange={(e) => setFiltrDataDo(e.target.value)}
                    />
                    <select
                        value={filtrAlbum}
                        onChange={(e) => setFiltrAlbum(e.target.value)}
                    >
                        <option value="">Wszystkie albumy</option>
                        {albumy.map((alb) => (
                            <option key={alb.id} value={alb.id}>
                                {alb.nazwa} (wł. {alb.wlasciciel_nazwa})
                            </option>
                        ))}
                    </select>
                    <div className="drzewo-box">
                        <div
                            onClick={() => setFiltrKategoria("")}
                            style={{
                                cursor: "pointer",
                                padding: "2px 6px",
                                backgroundColor:
                                    filtrKategoria === ""
                                        ? "#2a7b76"
                                        : "transparent",
                                borderRadius: "4px",
                                display: "inline-block",
                            }}
                        >
                            Wszystkie kategorie
                        </div>
                        <DrzewoKategorii
                            kategorie={kategorie}
                            wybraneIds={filtrKategoria ? [filtrKategoria] : []}
                            onWybierz={(id) => setFiltrKategoria(String(id))}
                            trybMulti={false}
                        />
                    </div>
                    <button onClick={() => pobierzDane(false)}>Filtruj</button>
                    <button
                        onClick={() => {
                            setFiltrSlowo("");
                            setFiltrDataOd("");
                            setFiltrDataDo("");
                            setFiltrKategoria("");
                            setFiltrAlbum("");
                            pobierzDane(true);
                        }}
                    >
                        Wyczyść
                    </button>
                </div>

                <div className="galeria">
                    {zdjecia.map((zdj) => (
                        <div
                            key={zdj.id}
                            className="karta"
                            onClick={() => setPodgladZdjecia(zdj)}
                            style={{ cursor: "pointer" }}
                        >
                            <img
                                src={zdj.miniatura || zdj.image}
                                alt={zdj.nazwa_pliku}
                            />
                            <h4>
                                {zdj.nazwa_pliku}
                                {zdj.format}
                            </h4>
                            <p className="info">
                                {zdj.data_wykonania} | {zdj.rozdzielczosc} |{" "}
                                {zdj.rozmiar} KB
                            </p>
                            <p>{zdj.opis}</p>
                            <p className="info">
                                Kategorie:{" "}
                                {zdj.przypisane_kategorie
                                    .map((k) => k.nazwa)
                                    .join(", ")}
                            </p>
                            {zdj.przypisane_albumy?.length > 0 && (
                                <p className="info">
                                    Albumy:{" "}
                                    {zdj.przypisane_albumy
                                        .map((a) => a.nazwa)
                                        .join(", ")}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* WIDOK 1: DODAWANIE ZDJEC */}
            {aktywnyEkran === "dodaj" && (
                <div className="sekcja">
                    <h2>Dodaj nowe zdjęcie do archiwum</h2>
                    <form
                        className="formularz"
                        onSubmit={obsluzDodawanieZdjecia}
                    >
                        <label>
                            Plik zdjęcia:{" "}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setPlik(e.target.files[0])}
                            />
                        </label>
                        <input
                            type="text"
                            placeholder="Opis słowny zdjęcia"
                            value={opis}
                            onChange={(e) => setOpis(e.target.value)}
                        />
                        <input
                            type="date"
                            value={dataWykonania}
                            onChange={(e) => setDataWykonania(e.target.value)}
                        />
                        <label>Kategorie:</label>
                        <div className="drzewo-box">
                            <DrzewoKategorii
                                kategorie={kategorie}
                                wybraneIds={wybraneKategorie}
                                onWybierz={(id) => {
                                    const idStr = String(id);
                                    setWybraneKategorie((prev) =>
                                        prev.includes(idStr)
                                            ? prev.filter(
                                                  (item) => item !== idStr,
                                              )
                                            : [...prev, idStr],
                                    );
                                }}
                                trybMulti={true}
                            />
                        </div>
                        <label>
                            Dodaj do istniejących albumów (opcjonalnie):
                        </label>
                        <div className="drzewo-box">
                            {albumy.length === 0 && (
                                <span className="info">
                                    Brak dostępnych albumów
                                </span>
                            )}
                            {albumy.map((alb) => {
                                const idStr = String(alb.id);
                                return (
                                    <div
                                        key={alb.id}
                                        style={{ margin: "3px 0" }}
                                    >
                                        <label style={{ cursor: "pointer" }}>
                                            <input
                                                type="checkbox"
                                                checked={wybraneAlbumy.includes(
                                                    idStr,
                                                )}
                                                onChange={() =>
                                                    setWybraneAlbumy((prev) =>
                                                        prev.includes(idStr)
                                                            ? prev.filter(
                                                                  (item) =>
                                                                      item !==
                                                                      idStr,
                                                              )
                                                            : [...prev, idStr],
                                                    )
                                                }
                                            />{" "}
                                            {alb.nazwa} (właściciel:{" "}
                                            {alb.wlasciciel_nazwa})
                                        </label>
                                    </div>
                                );
                            })}
                        </div>

                        <label>Lub utwórz nowy album i udostępnij:</label>
                        <input
                            type="text"
                            placeholder="Nazwa nowego albumu (opcjonalnie)"
                            value={nowyAlbumNazwa}
                            onChange={(e) => setNowyAlbumNazwa(e.target.value)}
                        />
                        {nowyAlbumNazwa.trim() !== "" && (
                            <div className="drzewo-box">
                                <div className="info">
                                    Udostępnij ten album użytkownikom:
                                </div>
                                {uzytkownicy
                                    .filter((u) => u.id !== userId)
                                    .map((u) => {
                                        const uidStr = String(u.id);
                                        return (
                                            <div
                                                key={u.id}
                                                style={{ margin: "3px 0" }}
                                            >
                                                <label
                                                    style={{
                                                        cursor: "pointer",
                                                    }}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={nowyAlbumUdostepnieni.includes(
                                                            uidStr,
                                                        )}
                                                        onChange={() =>
                                                            setNowyAlbumUdostepnieni(
                                                                (prev) =>
                                                                    prev.includes(
                                                                        uidStr,
                                                                    )
                                                                        ? prev.filter(
                                                                              (
                                                                                  item,
                                                                              ) =>
                                                                                  item !==
                                                                                  uidStr,
                                                                          )
                                                                        : [
                                                                              ...prev,
                                                                              uidStr,
                                                                          ],
                                                            )
                                                        }
                                                    />{" "}
                                                    {u.username}
                                                </label>
                                            </div>
                                        );
                                    })}
                            </div>
                        )}

                        <button type="submit">Zapisz zdjęcie</button>
                    </form>
                    <h3>Dodaj nową kategorię</h3>
                    <form
                        className="formularz"
                        onSubmit={obsluzDodawanieKategorii}
                    >
                        <input
                            type="text"
                            placeholder="Nazwa nowej kategorii"
                            value={nowaKategoriaNazwa}
                            onChange={(e) =>
                                setNowaKategoriaNazwa(e.target.value)
                            }
                        />
                        <select
                            value={nowaKategoriaNadrzedna}
                            onChange={(e) =>
                                setNowaKategoriaNadrzedna(e.target.value)
                            }
                        >
                            <option value="">Brak kategorii nadrzędnej</option>
                            {kategorie.map((kat) => (
                                <option key={kat.id} value={kat.id}>
                                    {kat.pelna_sciezka}
                                </option>
                            ))}
                        </select>
                        <button type="submit">Utwórz kategorię</button>
                    </form>
                </div>
            )}

            {/* WIDOK 2: NOSNIK */}
            {aktywnyEkran === "nosniki" && (
                <div className="sekcja">
                    <h2>Zewnętrzny nośnik danych</h2>
                    <button>Zapisz zdjęcia na nośnik docelowy</button>
                </div>
            )}

            {/* WIDOK 3: RAPORT */}
            {aktywnyEkran === "raport" && (
                <div className="sekcja">
                    <h2>Raport z wybranych zdjęć</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Nazwa pliku</th>
                                <th>Format</th>
                                <th>Rozdzielczość</th>
                                <th>Data wykonania</th>
                                <th>Rozmiar</th>
                                <th>Opis</th>
                            </tr>
                        </thead>
                        <tbody>
                            {zdjecia.map((zdj) => (
                                <tr key={zdj.id}>
                                    <td>{zdj.nazwa_pliku}</td>
                                    <td>{zdj.format}</td>
                                    <td>{zdj.rozdzielczosc}</td>
                                    <td>{zdj.data_wykonania}</td>
                                    <td>{zdj.rozmiar} KB</td>
                                    <td>{zdj.opis}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <button className="przycisk-raport">Zapisz Raport</button>
                </div>
            )}

            {podgladZdjecia && (
                <div
                    className="modal-tlo"
                    onClick={() => setPodgladZdjecia(null)}
                >
                    <div
                        className="modal-okno"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-lewa">
                            <img
                                src={podgladZdjecia.image}
                                alt={podgladZdjecia.nazwa_pliku}
                            />
                        </div>

                        <div className="modal-prawa">
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }}
                            >
                                <h3>
                                    {podgladZdjecia.nazwa_pliku}
                                    {podgladZdjecia.format}
                                </h3>
                                <button onClick={() => setPodgladZdjecia(null)}>
                                    ✕
                                </button>
                            </div>

                            <p>
                                <strong>Opis:</strong>{" "}
                                {podgladZdjecia.opis || "Brak opisu"}
                            </p>
                            <p>
                                <strong>Data wykonania:</strong>{" "}
                                {podgladZdjecia.data_wykonania || "Brak"}
                            </p>
                            <p>
                                <strong>Rozdzielczość:</strong>{" "}
                                {podgladZdjecia.rozdzielczosc}
                            </p>
                            <p>
                                <strong>Rozmiar pliku:</strong>{" "}
                                {podgladZdjecia.rozmiar} KB
                            </p>
                            <p>
                                <strong>Kategorie:</strong>{" "}
                                {podgladZdjecia.przypisane_kategorie?.length > 0
                                    ? podgladZdjecia.przypisane_kategorie
                                          .map((k) => k.nazwa)
                                          .join(", ")
                                    : "Brak"}
                            </p>
                            <p>
                                <strong>Albumy:</strong>{" "}
                                {podgladZdjecia.przypisane_albumy?.length > 0
                                    ? podgladZdjecia.przypisane_albumy
                                          .map((a) => a.nazwa)
                                          .join(", ")
                                    : "Brak"}
                            </p>

                            <hr
                                style={{
                                    margin: "12px 0",
                                    borderColor: "var(--border)",
                                }}
                            />
                            <h4>Metadane EXIF</h4>
                            {podgladZdjecia.exif &&
                            Object.keys(podgladZdjecia.exif).length > 0 ? (
                                <ul
                                    style={{
                                        paddingLeft: "18px",
                                        fontSize: "14px",
                                    }}
                                >
                                    {Object.entries(podgladZdjecia.exif).map(
                                        ([klucz, wartosc]) => (
                                            <li
                                                key={klucz}
                                                style={{ marginBottom: "4px" }}
                                            >
                                                <strong>{klucz}:</strong>{" "}
                                                {wartosc}
                                            </li>
                                        ),
                                    )}
                                </ul>
                            ) : (
                                <p className="info">
                                    Brak metadanych EXIF w tym pliku.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;
