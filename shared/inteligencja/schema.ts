const s={type:'STRING'};const n={type:'NUMBER'};
export const SCHEMA_AI={type:'OBJECT',required:['podsumowanie','wnioski','kategorie','scenariusz','regula'],properties:{
 podsumowanie:s,
 wnioski:{type:'ARRAY',items:{type:'OBJECT',required:['tytul','opis','dowody'],properties:{tytul:s,opis:s,dowody:{type:'ARRAY',items:s}}}},
 kategorie:{type:'ARRAY',items:{type:'OBJECT',required:['id','kategoria','pewnosc'],properties:{id:s,kategoria:s,pewnosc:n}}},
 scenariusz:{type:'OBJECT',nullable:true,required:['wplywy','koszty','zakup','miesiace'],properties:{wplywy:n,koszty:n,zakup:n,miesiace:{type:'INTEGER'}}},
 regula:{type:'OBJECT',nullable:true,required:['id','nazwa','wlaczona','warunek','prog','kontrahent','akcja','kategoria','inwestycje','cele'],properties:{id:s,nazwa:s,wlaczona:{type:'BOOLEAN'},warunek:{type:'STRING',enum:['wplyw','wydatek','kontrahent']},prog:n,kontrahent:s,akcja:{type:'STRING',enum:['przypomnij','kategoria','alokacja']},kategoria:s,inwestycje:n,cele:n}}
}};
