// @ts-nocheck
import React, { useState, useMemo, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

// --- CONFIGURAZIONE PROFILI ---
const CATEGORY_MAP = {
  R: { 
    label: 'Realistico', 
    color: '#4E2A54', 
    desc: 'Hai il dono prezioso di saper dialogare con la materia. La tua natura pratica e la tua capacità di agire con precisione sono pilastri fondamentali: sei una persona che non si ferma alle parole, ma dà vita alle idee attraverso l’impegno e la manualità.',
    strengths: 'Concretezza, Risoluzione di problemi reali, Persistenza e Onestà verso il compito.',
    reflection: 'Senti come la tua capacità di costruire e riparare possa portare ordine e utilità nel mondo che ti circonda?',
    jobs: ['Ingegnere Meccanico', 'Tecnico Specializzato', 'Artigiano d\'Eccellenza', 'Pilota', 'Agronomo']
  },
  I: { 
    label: 'Investigativo', 
    color: '#4E2A54', 
    desc: 'La tua mente è una bussola orientata verso la verità e la scoperta. Possiedi una curiosità insaziabile che ti spinge a guardare oltre l’apparente, cercando il "perché" profondo delle cose. La tua capacità analitica è una luce che illumina l’oscurità dell’incertezza.',
    strengths: 'Pensiero critico, Indipendenza intellettuale, Osservazione acuta e Metodo.',
    reflection: 'Qual è quella domanda o quel mistero che senti il bisogno profondo di risolvere per contribuire alla conoscenza?',
    jobs: ['Ricercatore Scientifico', 'Data Analyst', 'Medico Specialista', 'Sviluppatore Software', 'Analista']
  },
  A: { 
    label: 'Artistico', 
    color: '#4E2A54', 
    desc: 'Vedi sfumature che altri ignorano e hai il coraggio di seguire la tua intuizione. Essere "artistico" per te significa vivere con autenticità, cercando sempre un modo unico e personale per esprimere la tua visione del mondo, senza paura di uscire dagli schemi.',
    strengths: 'Originalità, Sensibilità estetica, Intuizione e Adattabilità creativa.',
    reflection: 'Qual è il messaggio unico che solo tu, con la tua sensibilità, puoi regalare al mondo?',
    jobs: ['Graphic Designer', 'Architetto', 'Copywriter', 'Curatore d\'Arte', 'Scrittore']
  },
  S: { 
    label: 'Sociale', 
    color: '#4E2A54', 
    desc: 'Sei il cuore pulsante delle relazioni umane. Il tuo superpotere è l’empatia: riesci a percepire i bisogni degli altri e a trasformarli in opportunità di crescita. La tua naturale propensione alla cura e all’ascolto crea ponti e guarisce le distanze.',
    strengths: 'Empatia, Comunicazione profonda, Collaborazione e Guida etica.',
    reflection: 'In che modo la tua capacità di ascoltare e accogliere può diventare una casa per chi cerca una guida?',
    jobs: ['Insegnante', 'Psicologo', 'HR Specialist', 'Formatore', 'Assistente Sociale']
  },
  E: { 
    label: 'Intraprendente', 
    color: '#4E2A54', 
    desc: 'Possiedi un’energia vitale che spinge te e gli altri verso nuovi orizzonti. Sei un leader naturale non per comando, ma per visione. La tua determinazione e il tuo coraggio nel prendere decisioni importanti sono il motore che trasforma i sogni in realtà concrete.',
    strengths: 'Leadership carismatica, Persuasione, Visione strategica e Coraggio.',
    reflection: 'Se avessi tutto il supporto del mondo, quale grande progetto vorresti guidare per lasciare un segno?',
    jobs: ['Imprenditore', 'Project Manager', 'Avvocato', 'Direttore Vendite', 'Politico']
  },
  C: { 
    label: 'Convenzionale', 
    color: '#4E2A54', 
    desc: 'Sei la garanzia di stabilità e integrità. In un mondo frenetico, la tua capacità di organizzare, pianificare e curare ogni minimo dettaglio è ciò che permette ai progetti di durare nel tempo. La tua affidabilità è un valore raro che dona sicurezza a chi collabora con te.',
    strengths: 'Efficienza, Precisione assoluta, Organizzazione e Rispetto degli standard.',
    reflection: 'Come potresti usare il tuo talento nell’organizzare per creare armonia e chiarezza nel caos quotidiano?',
    jobs: ['Analista Finanziario', 'Contabile d\'Impresa', 'Project Planner', 'Amministratore', 'Auditor']
  },
};

const questionsData = [
    { id: 1, text: "Ti senti soddisfatto quando riesci a riparare qualcosa di rotto con le tue mani?", category: "R" },
    { id: 2, text: "Ti perdi mai nel piacere di analizzare dati per scoprire la verità nascosta dietro un problema?", category: "I" },
    { id: 3, text: "Senti il bisogno di esprimere le tue emozioni attraverso la scrittura o la poesia?", category: "A" },
    { id: 4, text: "Ti emoziona l'idea di poter trasmettere le tue conoscenze a qualcuno che vuole imparare?", category: "S" },
    { id: 5, text: "Ti senti carico di energia quando devi convincere qualcuno della bontà di un'idea?", category: "E" },
    { id: 6, text: "Provi un senso di ordine e pace quando organizzi file e documenti con cura?", category: "C" },
    { id: 7, text: "Trovi piacere nell'usare attrezzi fisici per costruire o creare qualcosa di solido?", category: "R" },
    { id: 8, text: "Risolvere un enigma logico o un quesito matematico ti fa sentire intellettualmente vivo?", category: "I" },
    { id: 9, text: "La musica è per te un linguaggio con cui vorresti comunicare o creare?", category: "A" },
    { id: 10, text: "Senti una spinta naturale verso chi soffre e ha bisogno di ascolto e conforto?", category: "S" },
    { id: 11, text: "Ti viene naturale prendere in mano le redini di un gruppo per guidarlo al successo?", category: "E" },
    { id: 12, text: "Ti piace verificare che ogni numero e ogni dato in un bilancio sia al suo posto?", category: "C" },
    { id: 13, text: "Ti piace l'idea di montare o assemblare oggetti seguendo un disegno tecnico?", category: "R" },
    { id: 14, text: "Ti affascina esplorare i segreti della vita, come la biologia o il funzionamento del corpo?", category: "I" },
    { id: 15, text: "Ti senti libero quando puoi dipingere, disegnare o dare forma a un'opera visiva?", category: "A" },
    { id: 16, text: "Ti piacerebbe dedicare parte del tuo tempo a cause umanitarie o di volontariato?", category: "S" },
    { id: 17, text: "L'idea di rischiare per far nascere un tuo progetto imprenditoriale ti affascina?", category: "E" },
    { id: 18, text: "Trovi sicurezza nel seguire regole e procedure chiare e ben definite?", category: "C" },
    { id: 19, text: "Ami stare all'aria aperta, sentendo il contatto diretto con la natura e gli elementi?", category: "R" },
    { id: 20, text: "Ami approfondire argomenti scientifici o tecnologici leggendo saggi e riviste?", category: "I" },
    { id: 21, text: "Ti diverte immaginare e progettare lo stile o l'arredamento di uno spazio vuoto?", category: "A" },
    { id: 22, text: "Trovi gratificante spiegare concetti difficili rendendoli chiari per tutti?", category: "S" },
    { id: 23, text: "Ti piace parlare davanti a un pubblico per motivarlo o influenzare le sue scelte?", category: "E" },
    { id: 24, text: "Ti dà soddisfazione strutturare database o gestire fogli di calcolo complessi?", category: "C" },
    { id: 25, text: "Ti incuriosisce capire come funziona la meccanica di un veicolo o di un ingranaggio?", category: "R" },
    { id: 26, text: "Ti piacerebbe passare del tempo in un laboratorio per testare le tue ipotesi?", category: "I" },
    { id: 27, text: "Ti piacerebbe calarti nei panni di un altro personaggio su un palco o in un video?", category: "A" },
    { id: 28, text: "Hai la pazienza e il cuore per prenderti cura di chi è più fragile o anziano?", category: "S" },
    { id: 29, text: "Ti senti a tuo agio nel gestire risorse economiche per far crescere un'azienda?", category: "E" },
    { id: 30, text: "Ti senti a tuo agio nell'organizzare la logistica e i tempi di un ufficio?", category: "C" },
    { id: 31, text: "Lavorare il legno o il metallo ti dà un senso di realizzazione concreta?", category: "R" },
    { id: 32, text: "Ti dà soddisfazione osservare i dettagli infinitesimi attraverso un microscopio?", category: "I" },
    { id: 33, text: "Creare contenuti digitali originali ti permette di mostrare la tua visione unica?", category: "A" },
    { id: 34, text: "Ti senti portato a mediare e riportare la pace quando c'è un conflitto?", category: "S" },
    { id: 35, text: "Ti stimola la sfida di negoziare e chiudere accordi vantaggiosi?", category: "E" },
    { id: 36, text: "Sei meticoloso nel controllare che un prodotto rispetti gli standard di qualità?", category: "C" },
    { id: 37, text: "Ti sentiresti a tuo agio nel prenderti cura di un giardino o di esseri viventi?", category: "R" },
    { id: 38, text: "Senti il bisogno di capire le cause profonde di un fenomeno naturale?", category: "I" },
    { id: 39, text: "Visitare musei o mostre d'arte ti ricarica e ti ispira profondamente?", category: "A" },
    { id: 40, text: "Ti piace organizzare momenti di incontro che portino gioia a una comunità?", category: "S" },
    { id: 41, text: "Ti piace coordinare il talento degli altri assegnando i compiti giusti a ognuno?", category: "E" },
    { id: 42, text: "Ti piace scrivere report o verbali che siano specchio fedele della realtà?", category: "C" },
    { id: 43, text: "Ti piace l'idea di mettere le mani 'sotto il cofano' di un computer o di una macchina?", category: "R" },
    { id: 44, text: "Ti piace elaborare teorie astratte per spiegare il funzionamento del mondo?", category: "I" },
    { id: 45, text: "Ti piacerebbe disegnare abiti o accessori che riflettano uno stile personale?", category: "A" },
    { id: 46, text: "Credi che il lavoro di squadra sia più importante del successo individuale?", category: "S" },
    { id: 47, text: "Riesci a mantenere la calma e decidere in fretta quando sei sotto pressione?", category: "E" },
    { id: 48, text: "Ti senti gratificato quando riesci a gestire scadenze e impegni senza errori?", category: "C" },
    { id: 49, text: "Ti affascina la potenza e la precisione dei grandi macchinari industriali?", category: "R" },
    { id: 50, text: "Ti appassiona lo studio degli algoritmi o della logica dei software?", category: "I" },
    { id: 51, text: "Ti capita spesso di inventare storie, mondi o sceneggiature nella tua mente?", category: "A" },
    { id: 52, text: "Ti piacerebbe essere la persona a cui gli altri si rivolgono per un consiglio?", category: "S" },
    { id: 53, text: "Ti piace metterti in gioco e competere per dimostrare il tuo valore professionale?", category: "E" },
    { id: 54, text: "Lavorare con precisione chirurgica sui dati è una tua zona di comfort?", category: "C" },
    { id: 55, text: "Preferisci le attività che richiedono movimento e coordinazione fisica?", category: "R" },
    { id: 56, text: "Credi che il metodo scientifico sia lo strumento migliore per conoscere la realtà?", category: "I" },
    { id: 57, text: "Preferisci lavorare in ambienti dove la tua creatività non ha confini?", category: "A" },
    { id: 58, text: "Ti senti coinvolto quando si parla di benessere della società?", category: "S" },
    { id: 59, text: "Ti affascina il mondo del marketing e la capacità di promuovere un brand?", category: "E" },
    { id: 60, text: "Ti piace pianificare ogni dettaglio di un evento prima che inizi?", category: "C" },
];

export default function RiasecApp() {
  const [step, setStep] = useState(-1);
  const [user, setUser] = useState({ name: '', email: '' });
  const [scores, setScores] = useState({ R:0, I:0, A:0, S:0, E:0, C:0 });

  useEffect(() => { window.scrollTo(0, 0); }, [step]);

  const handleNext = (val) => {
    const currentQuestion = questionsData[step];
    if (currentQuestion) {
      setScores(prev => ({ ...prev, [currentQuestion.category]: prev[currentQuestion.category] + val }));
      setStep(prevStep => prevStep + 1);
    }
  };

  const generatePDF = async () => {
    const element = document.getElementById('report-container');
    
    // 1. Salva lo stato originale
    const originalStyle = element.style.height;
    const originalOverflow = element.style.overflow;
    
    // 2. Forza l'altezza e l'overflow per mostrare tutto il contenuto
    element.style.height = 'auto';
    element.style.overflow = 'visible';
    
    // 3. Torna in cima (fondamentale per html2canvas)
    window.scrollTo(0, 0);

    // 4. Attendi un attimo per il re-render completo
    setTimeout(async () => {
      try {
        const canvas = await html2canvas(element, {
          scale: 2, 
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
          windowWidth: element.scrollWidth,
          windowHeight: element.scrollHeight,
          scrollY: -window.scrollY
        });

        const imgData = canvas.toDataURL('image/png');
        
        // Calcolo dimensioni per PDF
        const pdfWidth = 210; // A4 mm
        const imgHeightInMm = (canvas.height * pdfWidth) / canvas.width;
        
        // Creiamo un PDF lungo quanto serve per contenere l'intera immagine
        const pdf = new jsPDF('p', 'mm', [pdfWidth, imgHeightInMm]);

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeightInMm);
        pdf.save(`Dossier_RIASEC_${user.name}.pdf`);
        
        // 5. Ripristina lo stato originale
        element.style.height = originalStyle;
        element.style.overflow = originalOverflow;
      } catch (error) {
        console.error("Errore generazione PDF:", error);
      }
    }, 500);
  };

  if (step === -1) {
    return (
      <div className="flex items-center justify-center min-h-[100svh] bg-[#fcfafb] p-6 font-sans text-[#4A4E59]">
        <div className="w-full max-w-md bg-white p-10 rounded-[3rem] shadow-sm border border-[#EBCBC9]">
          <div className="w-12 h-1.5 bg-[#4E2A54] mb-8 rounded-full"></div>
          <h1 className="text-4xl font-extrabold text-[#4E2A54] mb-3 tracking-tight">Chi sei tu?</h1>
          <p className="mb-10 text-sm italic">Inserisci i tuoi dati per ricevere il tuo dossier di orientamento.</p>
          <div className="space-y-6 text-left">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60 ml-1">Il tuo Nome</label>
              <input className="w-full p-4 bg-[#fcfafb] border border-[#EBCBC9] rounded-2xl outline-none" onChange={e => setUser({...user, name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60 ml-1">La tua Email</label>
              <input className="w-full p-4 bg-[#fcfafb] border border-[#EBCBC9] rounded-2xl outline-none" type="email" onChange={e => setUser({...user, email: e.target.value})} />
            </div>
            <button disabled={!user.name || !user.email.includes('@')} onClick={() => setStep(0)} className="w-full bg-[#4E2A54] text-white p-5 rounded-2xl font-bold shadow-xl shadow-[#4e2a54]/20 mt-6 uppercase tracking-widest text-xs transition-all">
              Inizia il Viaggio
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step >= 60) {
    const sortedScores = Object.entries(scores).sort(([,a],[,b]) => b-a);
    const results = sortedScores.slice(0, 3);
    const dom = CATEGORY_MAP[results[0][0]];

    return (
      <div className="min-h-screen bg-[#fcfafb] py-12 px-4 flex flex-col items-center text-[#4A4E59]">
        <div id="report-container" className="bg-white w-full max-w-3xl rounded-[3.5rem] shadow-2xl border border-[#EBCBC9] overflow-visible">
          
          <div className="bg-[#4E2A54] p-12 md:p-16 text-center text-white">
            <h2 className="uppercase tracking-[0.4em] text-[10px] font-black opacity-60 mb-4 text-[#EBCBC9]">REPORT DI ORIENTAMENTO RIASEC</h2>
            <h3 className="text-4xl font-extrabold mb-8 italic tracking-tighter">{user.name}</h3>
            
            <div className="mb-4">
              <span className="text-[10px] uppercase tracking-widest font-bold opacity-70 block mb-3">IL TUO CODICE PERSONALE</span>
              <div className="flex justify-center gap-3">
                {results.map(([key]) => (
                  <div key={key} className="w-16 h-16 rounded-3xl bg-[#EBCBC9] text-[#4E2A54] flex items-center justify-center text-3xl font-black shadow-lg">{key}</div>
                ))}
              </div>
            </div>

            <p className="text-[10px] md:text-xs text-[#EBCBC9] opacity-90 max-w-sm mx-auto leading-relaxed mt-6 italic">
              Il tuo codice è formato dalle iniziali delle tre aree in cui hai ottenuto il punteggio più alto. Rappresenta la tua combinazione unica di interessi e talenti dominanti. 
            </p>
          </div>

          <div className="p-10 md:p-14 text-left">
            <div className="mb-14">
              <h4 className="text-[#4E2A54] text-2xl font-bold mb-6 flex items-center gap-3">
                <span className="w-2 h-10 bg-[#EBCBC9] rounded-full inline-block"></span>
                Il tuo Profilo Prevalente: {dom.label}
              </h4>
              <p className="text-lg leading-relaxed mb-10 italic">"{dom.desc}"</p>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-[#fcfafb] p-8 rounded-3xl border border-[#EBCBC9]/50">
                  <h5 className="text-[#4E2A54] font-bold text-[10px] uppercase tracking-widest mb-4">I TUOI PUNTI DI FORZA</h5>
                  <p className="text-sm font-medium">{dom.strengths}</p>
                </div>
                <div className="bg-[#4E2A54] p-8 rounded-3xl text-[#EBCBC9]">
                  <h5 className="text-white font-bold text-[10px] uppercase tracking-widest mb-4 opacity-70">UNO STIMOLO PER TE</h5>
                  <p className="text-sm italic leading-relaxed text-white">{dom.reflection}</p>
                </div>
              </div>
            </div>

            <div className="mb-14">
              <h5 className="text-[#4E2A54] font-bold text-[10px] uppercase tracking-widest mb-8 text-center">LA TUA MAPPA RIASEC COMPLETA</h5>
              <div className="space-y-6">
                {sortedScores.map(([key, val]) => (
                  <div key={key}>
                    <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest mb-2">
                      <span>{CATEGORY_MAP[key].label}</span>
                      <span className="text-[#4E2A54] font-bold">{val}/50</span>
                    </div>
                    <div className="w-full bg-[#EBCBC9]/20 h-3 rounded-full overflow-hidden">
                      <div className="h-full bg-[#4E2A54] rounded-full transition-all duration-1000" style={{ width: `${(val/50)*100}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#EBCBC9]/10 p-10 rounded-[2.5rem] border border-[#EBCBC9]/40 text-center">
              <h5 className="text-[#4E2A54] font-bold mb-6 uppercase text-xs tracking-[0.2em]">PERCORSI E PROFESSIONI CONSIGLIATE</h5>
              <div className="flex flex-wrap justify-center gap-3">
                {results.flatMap(([key]) => CATEGORY_MAP[key].jobs).slice(0, 12).map((job, i) => (
                  <span key={i} className="bg-white text-[#4A4E59] border border-[#EBCBC9] px-6 py-3 rounded-2xl text-sm font-bold shadow-sm">{job}</span>
                ))}
              </div>
            </div>
          </div>
          
          <div className="bg-slate-50 p-6 text-center text-[9px] text-slate-400 uppercase tracking-[0.4em]">
            © {new Date().getFullYear()} • Modello di Orientamento Holland • Dossier riservato per {user.email}
          </div>
        </div>

        <button onClick={generatePDF} className="mt-12 bg-[#4E2A54] text-white px-12 py-5 rounded-2xl font-bold shadow-2xl hover:scale-105 transition-all flex items-center gap-4 uppercase tracking-widest text-xs">
          Scarica il Dossier PDF Completo
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[100svh] bg-[#fcfafb] p-6 text-[#4A4E59]">
      <div className="w-full max-w-xl">
        <div className="w-full bg-[#EBCBC9]/40 h-1.5 rounded-full mb-12 overflow-hidden">
          <div className="bg-[#4E2A54] h-full transition-all duration-500" style={{ width: `${((step + 1) / 60) * 100}%` }}></div>
        </div>
        <div className="bg-white p-12 md:p-16 rounded-[4rem] shadow-sm border border-[#EBCBC9] min-h-[420px] flex flex-col justify-between">
          <div className="text-left">
            <span className="text-[#4E2A54] font-black text-[10px] uppercase tracking-[0.4em] opacity-40">Domanda {step + 1} di 60</span>
            <h2 className="text-3xl md:text-4xl font-bold text-[#4E2A54] mt-8 leading-[1.15] tracking-tight">{questionsData[step].text}</h2>
          </div>
          <div className="grid grid-cols-5 gap-4 mt-16">
            {[1, 2, 3, 4, 5].map((num) => (
              <button key={num} onClick={() => handleNext(num)} className="group flex flex-col items-center gap-4 active:scale-90 transition-transform">
                <div className="w-full aspect-square rounded-3xl border-2 border-[#EBCBC9] flex items-center justify-center text-2xl font-black text-[#EBCBC9] group-hover:border-[#4E2A54] group-hover:text-[#4E2A54] transition-all">{num}</div>
                <span className="text-[9px] font-black uppercase opacity-30 group-hover:opacity-100">{num === 1 ? 'Poco' : num === 5 ? 'Molto' : ''}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}