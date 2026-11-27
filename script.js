const supabaseUrl = "https://zetqnrhakbtrecdhhqax.supabase.co";
const supabaseKey = "sb_publishable_g0G3ge3fkL1R0LFRmVejJQ_YHQs7TaJ";
const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);
const btnEsci = document.getElementById("btn-esci");
const messaggioBenvenuto = document.getElementById("messaggio-benvenuto");
let idUtente;
const btnPreferiti = document.getElementById("btn-preferiti");
let nomeCittaTrovata;
const listaPreferiti = document.getElementById("lista-preferiti");
const btnApriPreferiti = document.getElementById("btn-apri-preferiti");
btnApriPreferiti.addEventListener("click", function() {
     if (listaPreferiti.children.length === 0) {
    return;
    }
    listaPreferiti.classList.toggle("aperta");
});


async function controllaSessione() {                                              /*controllo con la funzione controllasessione che ti riporta al login se non sei gia autenticato */
    const { data, error } = await supabaseClient.auth.getSession()                          
     if (error || data.session === null) {
    window.location.href = "login.html";
} else {
    messaggioBenvenuto.textContent = "Benvenuto! " + data.session.user.email;
    idUtente = data.session.user.id;
    await caricaCittaPreferite();                                                      /*chiamata di funzione per selezionare i preferiti*/
}
}




btnEsci.addEventListener("click", async function () {                            /*controllo se il logout cliccando sul pulsante esci è riuscito, se error = null vuol dire che è riuscito*/
  const { error } = await supabaseClient.auth.signOut();
  if (error !== null)  {
  alert("Si è verificato un errore durante il logout. Riprova.")
  } else {
    window.location.href = "login.html";
  }
})

controllaSessione();



const inputCitta = document.getElementById("input-citta");
const btnCerca = document.getElementById("btn-cerca");
const risultato = document.getElementById("risultato");
const paragrafoCitta = document.getElementById("citta");
const paragrafoTemperatura = document.getElementById("temperatura");
const previsioni = document.getElementById("previsioni");
const paragrafoCondizioni = document.getElementById("condizioni");
const paragrafoIconaMeteo = document.getElementById("icona-meteo");
const previsioniOrarie = document.getElementById("previsioni-orarie");
const titoloOrario = document.getElementById("titolo-orario");


function gestisciRicerca() {
const citta = inputCitta.value.trim();
if (citta === "") {
    paragrafoCitta.textContent = "Inserisci una città";
    paragrafoTemperatura.textContent = "";
    paragrafoCondizioni.textContent = "";
    paragrafoIconaMeteo.textContent = "";
    previsioni.textContent = "";
    previsioniOrarie.textContent = "";
    titoloOrario.textContent = "";
} else {
    paragrafoCitta.textContent = citta;
    paragrafoTemperatura.textContent = "Caricamento...";
    cercaCitta(citta);
}
}

inputCitta.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
      gestisciRicerca()  
    }
});


btnCerca.addEventListener("click", function() {
gestisciRicerca()
});


async function cercaCitta(citta) {      
   try {                 /*parametro citta: è il nome del parametro che vogliamo cercare*/
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(citta)}&count=1&language=it&format=json`; 
    /* inserisce nell indirizzo la città che passiamo alla funzione ad esempio roma const url crea una variabile che contiene l'indirizzo.
    Il testo tra i backtick è l'indirizzo dell'API.
    name= indica all'API il nome della città da cercare.
    ${encodeURIComponent(citta)} inserisce la città scritta dall'utente.
    count=1 chiede al servizio al massimo un risultato.
    language=it richiede i nomi in italiano, quando disponibili.
    format=json richiede una risposta in formato JSON.*/

    const risposta = await fetch(url);
    if (!risposta.ok) {
       throw new Error("Errore nella ricerca della città");
    }
    const dati = await risposta.json();
    
    /*dati è l'oggetto che abbiamo ricevuto dalla prima API.
    results è l'array che contiene i risultati della ricerca.
    [0] indica il primo elemento, perché in JavaScript gli indici partono da zero.
    posizione è la variabile che contiene quell'elemento, con le sue proprietà, tra cui latitude e longitude. */
    if (!dati.results || dati.results.length === 0) {
      paragrafoCitta.textContent = "Città non trovata";
      paragrafoTemperatura.textContent = "";
      paragrafoCondizioni.textContent = "";
      paragrafoIconaMeteo.textContent = "";
      previsioni.textContent = "";
      previsioniOrarie.textContent = "";
      titoloOrario.textContent = "";
    } else {
    const posizione = dati.results[0]
    nomeCittaTrovata = posizione.name;
    console.log("Città trovata:", nomeCittaTrovata);
    const latitudine = posizione.latitude;
    const longitudine = posizione.longitude;
    
    const urlMeteo = `https://api.open-meteo.com/v1/forecast?latitude=${latitudine}&longitude=${longitudine}&current=temperature_2m,weather_code&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=7&timezone=auto`;
    const rispostaMeteo = await fetch(urlMeteo);
    if (!rispostaMeteo.ok) {
      throw new Error("Errore nel recupero del meteo");
    }
    const datiMeteo = await rispostaMeteo.json();
    const temperaturaMassima = datiMeteo.daily.temperature_2m_max[0];
    const temperaturaMinima = datiMeteo.daily.temperature_2m_min[0];
    const date = datiMeteo.daily.time;
    const temperatura = datiMeteo.current.temperature_2m;
    const codiceMeteo = datiMeteo.current.weather_code;
    const meteoAttuale = ottieniMeteo(codiceMeteo);


    paragrafoTemperatura.textContent = `${temperatura} °C | Min: ${temperaturaMinima} °C | Max: ${temperaturaMassima} °C`;
    paragrafoCitta.textContent = posizione.name;
    paragrafoCondizioni.textContent = meteoAttuale.descrizione;
    paragrafoIconaMeteo.textContent = meteoAttuale.icona
    previsioni.textContent = "";

    const temperatureMinime = datiMeteo.daily.temperature_2m_min;
    const temperatureMassime = datiMeteo.daily.temperature_2m_max;
    const codiciMeteoGiornalieri = datiMeteo.daily.weather_code;
    const orariMeteo =datiMeteo.hourly.time;
    const temperatureOrarie = datiMeteo.hourly.temperature_2m;
    const codiciMeteoOrari = datiMeteo.hourly.weather_code;

    const indiceMattina = orariMeteo.findIndex(function(element) {          /*findindex si utilizza tipo map sugli array e ci restituisce l indice di quell orario che serve a noi che abbiamo specificato con endswith*/
        return element.endsWith("T10:00");                                  /*condizione, verifica se il testo dato dall api termina con t10:00 e restituisce true o false*/
})

    const indicePomeriggio = orariMeteo.findIndex(function(element) {
    return element.endsWith("T16:00");
});

    const indiceSera = orariMeteo.findIndex(function(element) {
    return element.endsWith("T21:00");
});

   const temperaturaMattina = temperatureOrarie[indiceMattina];                    /* cosi salviamo in una variabile la temperatura delle ore 10:00 perche nell array della temperatura*/
   const temperaturaPomeriggio = temperatureOrarie[indicePomeriggio];             /*la posizione è la stessa del array dell orario  abbiamo la temperatura dell indice delle ore 10:00 ecc.*/
   const temperaturaSera = temperatureOrarie[indiceSera];

   const codiceMattina = codiciMeteoOrari[indiceMattina];
   const codicePomeriggio = codiciMeteoOrari[indicePomeriggio];
   const codiceSera = codiciMeteoOrari[indiceSera];

   const meteoMattina = ottieniMeteo(codiceMattina);
   const meteoPomeriggio = ottieniMeteo(codicePomeriggio);
   const meteoSera = ottieniMeteo(codiceSera);
   previsioniOrarie.textContent = "";
   const Orari = ["10:00", "16:00", "21:00"];

const temperatureScelte = [
    temperaturaMattina,
    temperaturaPomeriggio,
    temperaturaSera
];

const meteoScelto = [
    meteoMattina,
    meteoPomeriggio,
    meteoSera
];

 creaSchedeOrarie(Orari, temperatureScelte, meteoScelto);




    titoloOrario.style.display = "block";
    for (let i = 0; i < 7; i++) {
    const scheda = document.createElement("div");
    scheda.className = "scheda";
    const data = new Date(date[i] + "T12:00:00");                                /*prende la data scritta a numeri per trasformarla nel nome del giorno*/ 
    const nomeGiorno = data.toLocaleDateString("it-IT", { weekday: "long" });   /*prende la variabile data e tramite toLocaleDateString("it-IT", { weekday: "long" }); la trasforma nel nome del giorno */
    const minima = temperatureMinime[i]
    const massima = temperatureMassime[i]
    const codiceGiornaliero = codiciMeteoGiornalieri[i]

    let iconaGiorno = "";

    if (codiceGiornaliero === 0) iconaGiorno = "☀️";
    else if (codiceGiornaliero === 1) iconaGiorno = "🌤️";
    else if (codiceGiornaliero === 2) iconaGiorno = "⛅";
    else if (codiceGiornaliero === 3) iconaGiorno = "☁️";
    else if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(codiceGiornaliero)) iconaGiorno = "🌧️";
    else if ([71, 73, 75, 77, 85, 86].includes(codiceGiornaliero)) iconaGiorno = "❄️";
    else if ([45, 48].includes(codiceGiornaliero)) iconaGiorno = "🌫️";
    else if ([95, 96, 99].includes(codiceGiornaliero)) iconaGiorno = "⛈️";

    let descrizioneGiorno = "";

   if (codiceGiornaliero === 0) descrizioneGiorno = "Sereno";
   else if (codiceGiornaliero === 1) descrizioneGiorno = "Prevalentemente sereno";
   else if (codiceGiornaliero === 2) descrizioneGiorno = "Parzialmente nuvoloso";
   else if (codiceGiornaliero === 3) descrizioneGiorno = "Coperto";
   else if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(codiceGiornaliero)) descrizioneGiorno = "Pioggia";
   else if ([71, 73, 75, 77, 85, 86].includes(codiceGiornaliero)) descrizioneGiorno = "Neve";
   else if ([45, 48].includes(codiceGiornaliero)) descrizioneGiorno = "Nebbia";
   else if ([95, 96, 99].includes(codiceGiornaliero)) descrizioneGiorno = "Temporale";
   else descrizioneGiorno = "Condizioni variabili";

    scheda.innerHTML = `
    <h3>${nomeGiorno}</h3>
    <p class="temperatura-minima">
    Min: ${temperatureMinime[i]} °C
    </p>
    <p class="temperatura-massima">
    Max: ${temperatureMassime[i]} °C
    </p>
`;

    scheda.addEventListener("click", function() {
    document.querySelectorAll(".scheda").forEach(function(scheda) {
    scheda.classList.remove("selezionata");
    });

    scheda.classList.add("selezionata");
     const dataGiorno = date[i];
     const indiceMattina = orariMeteo.findIndex(function(element) {
    return element.includes(dataGiorno) && element.endsWith("T10:00");
    });
    const indicePomeriggio = orariMeteo.findIndex(function(element) {
    return element.includes(dataGiorno) && element.endsWith("T16:00");
});

    const indiceSera = orariMeteo.findIndex(function(element) {
    return element.includes(dataGiorno) && element.endsWith("T21:00");
});

const temperaturaMattina = temperatureOrarie[indiceMattina];
const temperaturaPomeriggio = temperatureOrarie[indicePomeriggio];
const temperaturaSera = temperatureOrarie[indiceSera];

const codiceMattina = codiciMeteoOrari[indiceMattina];
const codicePomeriggio = codiciMeteoOrari[indicePomeriggio];
const codiceSera = codiciMeteoOrari[indiceSera];

const meteoMattina = ottieniMeteo(codiceMattina);
const meteoPomeriggio = ottieniMeteo(codicePomeriggio);
const meteoSera = ottieniMeteo(codiceSera);
    previsioniOrarie.textContent = "";
    const orariScelti = ["10:00", "16:00", "21:00"];

const temperatureScelteGiorno = [
    temperaturaMattina,
    temperaturaPomeriggio,
    temperaturaSera
];

const meteoSceltoGiorno = [
    meteoMattina,
    meteoPomeriggio,
    meteoSera
];

creaSchedeOrarie(orariScelti, temperatureScelteGiorno, meteoSceltoGiorno);


    paragrafoCitta.textContent =  `${posizione.name} - ${nomeGiorno}`;
    paragrafoTemperatura.textContent = `Min: ${minima} °C | Max: ${massima} °C`;
    paragrafoIconaMeteo.textContent = iconaGiorno;
    paragrafoCondizioni.textContent = descrizioneGiorno;
   })
    previsioni.appendChild(scheda);                       /*inserisce nel contenitore previsioni il div scheda*/

   }


    }
   } catch (errore) {
      paragrafoTemperatura.textContent = errore.message;    /*errore.message si usa cosi che verrà visualizzato il messaggio specifico del throw*/

   }

}


function ottieniMeteo(codice) {
    let descrizione = "Condizioni non disponibili";
    let icona = "🌡️";

    if (codice === 0) {
        descrizione = "Sereno";
        icona = "☀️";
    } else if (codice === 1) {
        descrizione = "Prevalentemente sereno";
        icona = "🌤️";
    } else if (codice === 2) {
        descrizione = "Parzialmente nuvoloso";
        icona = "⛅";
    } else if (codice === 3) {
        descrizione = "Coperto";
        icona = "☁️";
    } else if (codice === 45) {
        descrizione = "Nebbia";
        icona = "🌫️";
    } else if (codice === 61) {
        descrizione = "Pioggia debole";
        icona = "🌧️";
    } else if (codice === 63) {
        descrizione = "Pioggia moderata";
        icona = "🌧️";
    } else if (codice === 65) {
        descrizione = "Pioggia forte";
        icona = "🌧️";
    } else if (codice === 71) {
        descrizione = "Neve debole";
        icona = "❄️";
    } else if (codice === 95) {
        descrizione = "Temporale";
        icona = "⛈️";
    }

    return {
        descrizione: descrizione,
        icona: icona
    };
}


function creaSchedeOrarie(orari, temperature, meteo) {
    previsioniOrarie.textContent = "";
for (let i = 0; i < 3; i++) {
    const schedaOrari = document.createElement("div");
    schedaOrari.className = "schedaOrari";
    const orarioAttuale = orari[i];
    const temperaturaAttuale = temperature[i];
    const meteoAttuale = meteo[i];
    schedaOrari.innerHTML = `
    <h3>${orarioAttuale}</h3>
    <p>${meteoAttuale.icona}</p>
    <p>${temperaturaAttuale} °C</p>
    <p>${meteoAttuale.descrizione}</p>
`;

    previsioniOrarie.appendChild(schedaOrari);
}
}


async function salvaCittaPreferita() {

       if (!nomeCittaTrovata || inputCitta.value.trim() === "") {
        alert("Prima cerca una città!");
        return;
    }

    // CONTROLLO: verifico se la città è già presente
    const { data: cittaGiaSalvata, error: erroreControllo } = await supabaseClient
        .from("citta_preferite")
        .select("*")
        .eq("user_id", idUtente)
        .eq("nome_citta", nomeCittaTrovata);
        

    if (erroreControllo !== null) {
        alert("Errore durante il controllo dei preferiti");

    } else if (cittaGiaSalvata.length > 0) {
        alert("Questa città è già presente nei preferiti!");

    } else {

        // SALVATAGGIO: inserisco la nuova città
        const { error } = await supabaseClient
            .from("citta_preferite")
            .insert({
                user_id: idUtente,
                nome_citta: nomeCittaTrovata
            });

        if (error === null) {
            alert("Città aggiunta ai preferiti!");
            listaPreferiti.textContent = "";
            await caricaCittaPreferite();
        } else {
            alert("Città non salvata");
        }
    }
}

async function caricaCittaPreferite() {
const { data, error } = await supabaseClient
  .from("citta_preferite")
  .select ("*")                                      /*comando che seleziona tutte le colonne del database*/ /*si limita a leggere e restituire dati..poi con un for noi possiamo*/
    .eq("user_id", idUtente)                         /*.eq() è il filtro che confronta la colonna user_id con l'ID dell'utente autenticato.*/ /*Restituisci soltanto le righe in cui user_id corrisponde a idUtente.*/
  
   if (error !== null) {
    alert("errore nel caricamento delle città preferite");
} else {
    for (let i = 0; i < data.length; i++) {
        const paragrafo = document.createElement("div");
        const idCitta = data[i].id;                                           /* recupera l'ID della singola città dal database, così possiamo identificare esattamente quale riga eliminare */
        const btnElimina = document.createElement("button");    
        btnElimina.textContent = "🗑️";
        btnElimina.classList.add("btn-elimina-preferito"); 
        paragrafo.classList.add("citta-preferita");
        const nomeCitta = document.createElement("span");
        nomeCitta.textContent = data[i].nome_citta;
        paragrafo.appendChild(nomeCitta);
        const iconaMeteo = document.createElement("span");
        iconaMeteo.textContent = "⏳";
        iconaMeteo.classList.add("icona-meteo");

        paragrafo.appendChild(iconaMeteo);
        caricaMeteoPreferito(data[i].nome_citta, iconaMeteo);
        paragrafo.appendChild(btnElimina); 
        btnElimina.addEventListener("click", function () {
        eliminaCitta(idCitta);
});     
        listaPreferiti.appendChild(paragrafo);
    }
      
}
}

async function caricaMeteoPreferito(nomeCitta, iconaMeteo) {
   const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(nomeCitta)}&count=1&language=it&format=json`;
     const risposta = await fetch(url);
     const dati = await risposta.json();
     const posizione = dati.results[0];
     const latitudine = posizione.latitude;
     const longitudine = posizione.longitude;
     const urlMeteo = `https://api.open-meteo.com/v1/forecast?latitude=${latitudine}&longitude=${longitudine}&current=weather_code&timezone=auto`;
     const rispostaMeteo = await fetch(urlMeteo);
     const datiMeteo = await rispostaMeteo.json();
     const codiceMeteo = datiMeteo.current.weather_code;
     const meteoAttuale = ottieniMeteo(codiceMeteo);
     iconaMeteo.textContent = meteoAttuale.icona;
}

async function eliminaCitta(idCitta) {
 const { error } = await supabaseClient
        .from("citta_preferite")
        .delete()
        .eq("id", idCitta)
        .eq("user_id", idUtente);

    if (error !== null) {
        alert("Errore durante l'eliminazione della città");
    } else {
        alert("Città eliminata dai preferiti!");
        listaPreferiti.textContent = "";
        await caricaCittaPreferite();
        if (listaPreferiti.children.length === 0) {
        listaPreferiti.classList.remove("aperta");
}
    }
}


btnPreferiti.addEventListener("click", salvaCittaPreferita);

