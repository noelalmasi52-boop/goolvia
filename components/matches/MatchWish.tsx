"use client";

import { useState } from "react";
import InquiryHandoff from "@/components/ui/InquiryHandoff";
import { inquiryLinks, openWhatsApp, type Inquiry } from "@/lib/inquiry";
import s from "./MatchWish.module.css";

const SUBJECT = "Ahoj, chcem ísť na zápas, ktorý nemáte v ponuke.";
const EMAIL_URL = inquiryLinks({ subject: SUBJECT, fields: {} }).email;

export default function MatchWish() {
  const [match, setMatch] = useState("");
  const [people, setPeople] = useState("2");
  const [inquiry, setInquiry] = useState<Inquiry | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Inquiry = { subject: SUBJECT, fields: { Zápas: match, "Počet ľudí": people } };
    openWhatsApp(next);
    setInquiry(next);
  }

  return (
    <section id="iny-zapas" className={s.section}>
      <div className={s.grid}>
        <div>
          <h2 className={s.title}>Máš v hlave<br /><span>iný zápas?</span></h2>
          <p className={s.text}>
            Napíš nám, na ktorý zápas chceš ísť, aj keď ho v ponuke nemáme. Pozrieme dopravu, hotel aj vstupenky a pošleme ti najlacnejšiu cestu, akú nájdeme.
          </p>
        </div>

        {inquiry ? (
          <InquiryHandoff inquiry={inquiry} onEdit={() => setInquiry(null)} />
        ) : (
          <form className={s.card} onSubmit={handleSubmit}>
            <label className={s.field}>
              Zápas alebo tím
              <input required value={match} onChange={(e) => setMatch(e.target.value)} placeholder="napr. Liverpool doma" />
            </label>
            <label className={s.field}>
              Koľko vás ide
              <select value={people} onChange={(e) => setPeople(e.target.value)}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                  <option key={n} value={String(n)}>{n} {n === 1 ? "osoba" : n < 5 ? "osoby" : "osôb"}</option>
                ))}
              </select>
            </label>
            <button type="submit" className={s.submit}>Poslať cez WhatsApp</button>
            <p className={s.other}>
              Nemáš WhatsApp? Napíš nám na{" "}
              <a href="https://www.instagram.com/goolviaztn/" target="_blank" rel="noopener noreferrer">Instagram</a>
              {" "}alebo{" "}
              <a href={EMAIL_URL}>email</a>. Odpovieme do 24 hodín.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
