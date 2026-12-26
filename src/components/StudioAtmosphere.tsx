/** Quiet, non-interactive illustrations for the paper workspace. */
export function StudioAtmosphere({ page }: { page: "home" | "studio" | "composer" }) {
  return <div className={`studio-atmosphere atmosphere-${page}`} aria-hidden="true">
    <svg className="atmosphere-sprig" viewBox="0 0 110 150" fill="none">
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 141C38 111 55 75 73 22M34 118C27 102 22 91 18 78M47 94C62 86 75 79 87 66M58 66C48 52 44 42 42 32" />
        <path d="M28 103C13 101 8 90 8 80c12 3 20 11 20 23ZM38 111c6-15 17-19 30-19-5 12-15 19-30 19ZM48 90C34 84 29 74 30 62c13 6 19 15 18 28ZM64 80c7-13 19-16 31-15-6 12-17 17-31 15ZM56 60C44 56 39 46 40 35c12 4 17 13 16 25ZM66 43c-2-12 3-22 13-29 2 12-2 22-13 29Z" fill="#dce5cf" />
      </g>
      <g fill="#cf8b72" stroke="#a85f4c" strokeWidth="1">
        <path d="M82 24c-9-5-6-13 1-12 0-8 9-10 12-3 7-4 13 3 8 9 5 6 0 13-7 10-3 8-12 7-14-4Z" />
        <circle cx="92" cy="19" r="3" fill="#f1dfb8" />
      </g>
    </svg>
    <svg className="atmosphere-stars" viewBox="0 0 100 90" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M35 8 39 23 53 28 39 32 35 47 31 32 17 28 31 23Z" />
      <path d="m70 43 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" />
      <path d="M12 59h5v-5h5v5h5v5h-5v5h-5v-5h-5Z" />
    </svg>
  </div>;
}

/** A small illustrated landscape behind the homepage's character studies. */
export function WorkshopLandscape() {
  return <svg className="workshop-landscape" viewBox="0 0 560 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <g stroke="#a6ae91" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="450" cy="43" r="22" fill="#efdbc2" stroke="#c99177" />
      <path d="M15 52h43m-34-5h23m104-19h35m-27 5h41m294 23h36m-22 5h39" fill="none" />
      <path d="M0 139c50-9 74-45 116-57 39-11 62 15 93 22 37 10 72-35 112-38 43-3 72 29 111 37 46 9 79-18 128-26v153H0Z" fill="#e6e6d2" />
      <path d="M0 160c62-20 98-16 149-30 49-13 76-37 122-30 53 8 91 33 139 32 59-2 104-26 150-24v122H0Z" fill="#d8dfc8" />
      <path d="M0 185c63-12 111-30 170-24 61 6 106 20 170 8 75-14 133-34 220-22v83H0Z" fill="#e8dfc9" />
      <g fill="#d3dcbf">
        <path d="m21 141 9-17-5 1 10-17 9 17-5-1 9 17Z" />
        <path d="M35 140v13m18-15 7-13-4 1 8-15 8 15-4-1 7 13Zm11 0v11" />
        <path d="m507 123 9-17-5 1 10-18 10 18-5-1 9 17Zm14 0v11" />
      </g>
      <g transform="translate(239 70)" fill="#efe3ce" stroke="#a79c82">
        <path d="M0 17 22 0l23 17-4 3L22 7 4 20Z" fill="#d7b8a1" />
        <path d="M6 19 22 8l17 11v17H6Z" />
        <path d="M18 36V24h8v12m5-16h5v7h-5Z" fill="#d5ceb3" />
      </g>
      <g fill="none" stroke="#acb396">
        <path d="m91 61 3-7 3 7 7 3-7 3-3 7-3-7-7-3Zm235-24 2-5 2 5 5 2-5 2-2 5-2-5-5-2Z" />
        <path d="M119 145q9-4 17-2m247 10q9-4 18-3m-221 40q11-3 22-1" />
      </g>
    </g>
  </svg>;
}
