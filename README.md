# Castellstats

Aplicació web Next.js + Supabase per a la comunitat castellera.

## Inclou aquesta versió

- Autenticació amb nom d'usuari i contrasenya via Supabase Auth.
- Dos tipus de perfil personal: casteller/a i aficionat/da.
- Pàgines de colla amb informació, actuacions i castells oficials.
- Explorador de colles, diades i catàleg de castells.
- Publicacions amb imatges/vídeos, reaccions i comentaris.
- Seguiment de colles, diades i castells.
- Registre de participacions personals.
- Rànquing calculat només a partir de resultats oficials.
- Polítiques RLS per limitar l'accés i les modificacions.

## 1. Preparar Supabase

1. Obre el projecte de Supabase.
2. Ves a **SQL Editor**.
3. Executa el contingut complet de `supabase/schema.sql`.
4. A **Authentication > Providers > Email**, desactiva la confirmació de correu si mantens l'accés només amb nom d'usuari. Aquesta app crea un correu tècnic intern a partir del nom d'usuari; no és una bústia real.
5. A **Authentication > URL Configuration**, configura la URL local i la URL de Vercel.

L'SQL és idempotent en les taules noves i conserva les taules antigues `beers` i `friendships`. No les esborra. Les dades oficials i les participacions personals són taules diferents.

## 2. Variables d'entorn

Copia `.env.example` a `.env.local` i posa-hi els valors de **Project Settings > API**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://EL_TEU_PROJECTE.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=LA_TEVA_CLAU_PUBLICABLE
```

No comparteixis `.env.local`, claus `service_role` ni contrasenyes. La clau pública/anon és la que pot utilitzar el navegador, protegida per RLS.

## 3. Instal·lar i executar

```bash
npm install
npm run dev
```

Obre http://localhost:3000.

Per comprovar els tipus:

```bash
npm run typecheck
```

Per preparar producció:

```bash
npm run build
```

## 4. Publicar a Vercel

1. Puja el projecte a GitHub.
2. Importa el repositori a Vercel.
3. Afegeix `NEXT_PUBLIC_SUPABASE_URL` i `NEXT_PUBLIC_SUPABASE_ANON_KEY` a les variables d'entorn de Vercel.
4. Desplega.

## 5. Important sobre les dades oficials

- Les propostes de diades entren amb estat `pending`.
- Les participacions personals van a `participations`.
- Les estadístiques del rànquing només compten registres de `event_castells` amb `is_official = true` vinculats a diades amb `status = 'official'`.
- La verificació oficial s'ha de fer per una persona responsable de la colla o per un procés editorial/administratiu. Aquesta primera versió deixa preparades les polítiques, però encara no inclou un panell d'administració complet.
- El catàleg de castells inclòs és inicial i s'ha d'ampliar/revisar abans d'utilitzar-lo com a referència exhaustiva.

## 6. Funcionalitats pendents d'una segona fase

- Panell d'administració i verificació de diades/resultats.
- Gestió completa de membres i permisos de cada colla.
- Edició i eliminació de publicacions i fitxers associats.
- Estadístiques per temporada amb més mètriques i filtres.
- Recuperació de contrasenya i autenticació amb correu real.
- Moderació, denúncies i eines de privacitat.
