import { useState, useEffect } from "react";
import "./App.css";

function App() {
    const [czyZalogowany, setCzyZalogowany] = useState(false);
    const [loginUzytkownika, setLoginUzytkownika] = useState("");
    const [haslo, setHaslo] = useState("");
    const [aktywnyEkran, setAktywnyEkran] = useState("dodaj");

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

    const [filtrSlowo, setFiltrSlowo] = useState("");
    const [filtrDataOd, setFiltrDataOd] = useState("");
    const [filtrDataDo, setFiltrDataDo] = useState("");
    const [filtrKategoria, setFiltrKategoria] = useState("");

    const pobierzDane = async (czyReset = false) => {
        try {
            const params = new URLSearchParams();
            if (!czyReset) {
                if (filtrSlowo) params.append("szukaj", filtrSlowo);
                if (filtrDataOd) params.append("data_od", filtrDataOd);
                if (filtrDataDo) params.append("data_do", filtrDataDo);
                if (filtrKategoria) params.append("kategoria", filtrKategoria);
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
        } catch (err) {
            console.error("Błąd połączenia z API:", err);
        }
    };

    useEffect(() => {
        if (czyZalogowany) {
            pobierzDane();
        }
    }, [czyZalogowany]);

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
                        value={filtrKategoria}
                        onChange={(e) => setFiltrKategoria(e.target.value)}
                    >
                        <option value="">Wszystkie kategorie</option>
                        {kategorie.map((kat) => (
                            <option key={kat.id} value={kat.id}>
                                {kat.pelna_sciezka}
                            </option>
                        ))}
                    </select>
                    <button onClick={() => pobierzDane(false)}>Filtruj</button>
                    <button
                        onClick={() => {
                            setFiltrSlowo("");
                            setFiltrDataOd("");
                            setFiltrDataDo("");
                            setFiltrKategoria("");
                            pobierzDane(true);
                        }}
                    >
                        Wyczyść
                    </button>
                </div>

                <div className="galeria">
                    {zdjecia.map((zdj) => (
                        <div key={zdj.id} className="karta">
                            <img src={zdj.image} alt={zdj.nazwa_pliku} />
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
                        {/* <input
                            type="text"
                            placeholder="Rozdzielczość"
                            value={rozdzielczosc}
                            onChange={(e) => setRozdzielczosc(e.target.value)}
                        /> */}
                        <label>
                            Kategorie (przytrzymaj Ctrl, aby wybrać kilka):
                        </label>
                        <select
                            multiple
                            value={wybraneKategorie}
                            onChange={(e) =>
                                setWybraneKategorie(
                                    Array.from(
                                        e.target.selectedOptions,
                                        (opt) => opt.value,
                                    ),
                                )
                            }
                        >
                            {kategorie.map((kat) => (
                                <option key={kat.id} value={kat.id}>
                                    {kat.pelna_sciezka}
                                </option>
                            ))}
                        </select>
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
        </div>
    );
}

export default App;
