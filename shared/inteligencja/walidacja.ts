export const obiekt=(x:unknown):x is Record<string,unknown>=>typeof x==='object'&&x!==null&&!Array.isArray(x);
export const tekst=(x:unknown,max=1200):x is string=>typeof x==='string'&&x.length<=max;
export const liczba=(x:unknown,min=0,max=1e10):x is number=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
