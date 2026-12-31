// TEO_ASSISTANT_PORTAL_V3
import { createPortal } from 'react-dom'
// TEO_MOBILE_FINAL_V1
// TEO_ASSISTANT_COMPACT_V3
// TEO_DESKTOP_ASSISTANT_V1
import { useDesktopAssistant, DesktopAssistantFace } from './DesktopAssistant'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Headphones, MessageCircle, Send, Play, Mail, PackageSearch, Globe, X, ArrowUp } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext'
import { supabase } from '../../lib/supabase'
import Container from './Container'
import './TeoFooter.css'


function Facebook({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 21v-8h3l.5-3H14V8c0-1 .3-2 2-2h2V3.3A20 20 0 0 0 15 3c-3 0-5 1.8-5 5v2H7v3h3v8z"/></svg>
}
function Instagram({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
}
function TikTok({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 2h3a6 6 0 0 0 5 5v3a9 9 0 0 1-5-1.6V16a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3z"/></svg>
}

const obj = (v: unknown): Record<string, unknown> => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {}
const str = (v: unknown) => typeof v === 'string' ? v.trim() : ''


// TEO_SOCIALS_WHITE_V2. Brand SVG paths: Font Awesome Free, by Fonticons, Inc.
// Icons licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
// Source: https://fontawesome.com/license/free ; monochrome rendering.
const teoBrandPaths: Record<string, [number,number,string]> = {"ghost":[512,512,"M496.926,366.6c-3.373-9.176-9.8-14.086-17.112-18.153-1.376-.806-2.641-1.451-3.72-1.947-2.182-1.128-4.414-2.22-6.634-3.373-22.8-12.09-40.609-27.341-52.959-45.42a102.889,102.889,0,0,1-9.089-16.12c-1.054-3.013-1-4.724-.248-6.287a10.221,10.221,0,0,1,2.914-3.038c3.918-2.591,7.96-5.22,10.7-6.993,4.885-3.162,8.754-5.667,11.246-7.44,9.362-6.547,15.909-13.5,20-21.278a42.371,42.371,0,0,0,2.1-35.191c-6.2-16.318-21.613-26.449-40.287-26.449a55.543,55.543,0,0,0-11.718,1.24c-1.029.224-2.059.459-3.063.72.174-11.16-.074-22.94-1.066-34.534-3.522-40.758-17.794-62.123-32.674-79.16A130.167,130.167,0,0,0,332.1,36.443C309.515,23.547,283.91,17,256,17S202.6,23.547,180,36.443a129.735,129.735,0,0,0-33.281,26.783c-14.88,17.038-29.152,38.44-32.673,79.161-.992,11.594-1.24,23.435-1.079,34.533-1-.26-2.021-.5-3.051-.719a55.461,55.461,0,0,0-11.717-1.24c-18.687,0-34.125,10.131-40.3,26.449a42.423,42.423,0,0,0,2.046,35.228c4.105,7.774,10.652,14.731,20.014,21.278,2.48,1.736,6.361,4.24,11.246,7.44,2.641,1.711,6.5,4.216,10.28,6.72a11.054,11.054,0,0,1,3.3,3.311c.794,1.624.818,3.373-.36,6.6a102.02,102.02,0,0,1-8.94,15.785c-12.077,17.669-29.363,32.648-51.434,44.639C32.355,348.608,20.2,352.75,15.069,366.7c-3.868,10.528-1.339,22.506,8.494,32.6a49.137,49.137,0,0,0,12.4,9.387,134.337,134.337,0,0,0,30.342,12.139,20.024,20.024,0,0,1,6.126,2.741c3.583,3.137,3.075,7.861,7.849,14.78a34.468,34.468,0,0,0,8.977,9.127c10.019,6.919,21.278,7.353,33.207,7.811,10.776.41,22.989.881,36.939,5.481,5.778,1.91,11.78,5.605,18.736,9.92C194.842,480.951,217.707,495,255.973,495s61.292-14.123,78.118-24.428c6.907-4.24,12.872-7.9,18.489-9.758,13.949-4.613,26.163-5.072,36.939-5.481,11.928-.459,23.187-.893,33.206-7.812a34.584,34.584,0,0,0,10.218-11.16c3.434-5.84,3.348-9.919,6.572-12.771a18.971,18.971,0,0,1,5.753-2.629A134.893,134.893,0,0,0,476.02,408.71a48.344,48.344,0,0,0,13.019-10.193l.124-.149C498.389,388.5,500.708,376.867,496.926,366.6Zm-34.013,18.277c-20.745,11.458-34.533,10.23-45.259,17.137-9.114,5.865-3.72,18.513-10.342,23.076-8.134,5.617-32.177-.4-63.239,9.858-25.618,8.469-41.961,32.822-88.038,32.822s-62.036-24.3-88.076-32.884c-31-10.255-55.092-4.241-63.239-9.858-6.609-4.563-1.24-17.211-10.341-23.076-10.739-6.907-24.527-5.679-45.26-17.075-13.206-7.291-5.716-11.8-1.314-13.937,75.143-36.381,87.133-92.552,87.666-96.719.645-5.046,1.364-9.014-4.191-14.148-5.369-4.96-29.189-19.7-35.8-24.316-10.937-7.638-15.748-15.264-12.2-24.638,2.48-6.485,8.531-8.928,14.879-8.928a27.643,27.643,0,0,1,5.965.67c12,2.6,23.659,8.617,30.392,10.242a10.749,10.749,0,0,0,2.48.335c3.6,0,4.86-1.811,4.612-5.927-.768-13.132-2.628-38.725-.558-62.644,2.84-32.909,13.442-49.215,26.04-63.636,6.051-6.932,34.484-36.976,88.857-36.976s82.88,29.92,88.931,36.827c12.611,14.421,23.225,30.727,26.04,63.636,2.071,23.919.285,49.525-.558,62.644-.285,4.327,1.017,5.927,4.613,5.927a10.648,10.648,0,0,0,2.48-.335c6.745-1.624,18.4-7.638,30.4-10.242a27.641,27.641,0,0,1,5.964-.67c6.386,0,12.4,2.48,14.88,8.928,3.546,9.374-1.24,17-12.189,24.639-6.609,4.612-30.429,19.343-35.8,24.315-5.568,5.134-4.836,9.1-4.191,14.149.533,4.228,12.511,60.4,87.666,96.718C468.629,373.011,476.119,377.524,462.913,384.877Z"],"☎":[448,512,"M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"],"➤":[496,512,"M248,8C111.033,8,0,119.033,0,256S111.033,504,248,504,496,392.967,496,256,384.967,8,248,8ZM362.952,176.66c-3.732,39.215-19.881,134.378-28.1,178.3-3.476,18.584-10.322,24.816-16.948,25.425-14.4,1.326-25.338-9.517-39.287-18.661-21.827-14.308-34.158-23.215-55.346-37.177-24.485-16.135-8.612-25,5.342-39.5,3.652-3.793,67.107-61.51,68.335-66.746.153-.655.3-3.1-1.154-4.384s-3.59-.849-5.135-.5q-3.283.746-104.608,69.142-14.845,10.194-26.894,9.934c-8.855-.191-25.888-5.006-38.551-9.123-15.531-5.048-27.875-7.717-26.8-16.291q.84-6.7,18.45-13.7,108.446-47.248,144.628-62.3c68.872-28.647,83.183-33.623,92.511-33.789,2.052-.034,6.639.474,9.61,2.885a10.452,10.452,0,0,1,3.53,6.716A43.765,43.765,0,0,1,362.952,176.66Z"],"channel":[448,512,"M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"],"play":[576,512,"M549.655 124.083c-6.281-23.65-24.787-42.276-48.284-48.597C458.781 64 288 64 288 64S117.22 64 74.629 75.486c-23.497 6.322-42.003 24.947-48.284 48.597-11.412 42.867-11.412 132.305-11.412 132.305s0 89.438 11.412 132.305c6.281 23.65 24.787 41.5 48.284 47.821C117.22 448 288 448 288 448s170.78 0 213.371-11.486c23.497-6.321 42.003-24.171 48.284-47.821 11.412-42.867 11.412-132.305 11.412-132.305s0-89.438-11.412-132.305zm-317.51 213.508V175.185l142.739 81.205-142.739 81.201z"],"X":[512,512,"M389.2 48h70.6L305.6 224.2 487 464H345L233.7 318.6 106.5 464H35.8L200.7 275.5 26.8 48H172.4L272.9 180.9 389.2 48zM364.4 421.8h39.1L151.1 88h-42L364.4 421.8z"],"@":[448,512,"M331.5 235.7c2.2 .9 4.2 1.9 6.3 2.8c29.2 14.1 50.6 35.2 61.8 61.4c15.7 36.5 17.2 95.8-30.3 143.2c-36.2 36.2-80.3 52.5-142.6 53h-.3c-70.2-.5-124.1-24.1-160.4-70.2c-32.3-41-48.9-98.1-49.5-169.6V256v-.2C17 184.3 33.6 127.2 65.9 86.2C102.2 40.1 156.2 16.5 226.4 16h.3c70.3 .5 124.9 24 162.3 69.9c18.4 22.7 32 50 40.6 81.7l-40.4 10.8c-7.1-25.8-17.8-47.8-32.2-65.4c-29.2-35.8-73-54.2-130.5-54.6c-57 .5-100.1 18.8-128.2 54.4C72.1 146.1 58.5 194.3 58 256c.5 61.7 14.1 109.9 40.3 143.3c28 35.6 71.2 53.9 128.2 54.4c51.4-.4 85.4-12.6 113.7-40.9c32.3-32.2 31.7-71.8 21.4-95.9c-6.1-14.2-17.1-26-31.9-34.9c-3.7 26.9-11.8 48.3-24.7 64.8c-17.1 21.8-41.4 33.6-72.7 35.3c-23.6 1.3-46.3-4.4-63.9-16c-20.8-13.8-33-34.8-34.3-59.3c-2.5-48.3 35.7-83 95.2-86.4c21.1-1.2 40.9-.3 59.2 2.8c-2.4-14.8-7.3-26.6-14.6-35.2c-10-11.7-25.6-17.7-46.2-17.8H227c-16.6 0-39 4.6-53.3 26.3l-34.4-23.6c19.2-29.1 50.3-45.1 87.8-45.1h.8c62.6 .4 99.9 39.5 103.7 107.7l-.2 .2zm-156 68.8c1.3 25.1 28.4 36.8 54.6 35.3c25.6-1.4 54.6-11.4 59.5-73.2c-13.2-2.9-27.8-4.4-43.4-4.4c-4.8 0-9.6 .1-14.4 .4c-42.9 2.4-57.2 23.2-56.2 41.8l-.1 .1z"],"bolt":[512,512,"M256.55 8C116.52 8 8 110.34 8 248.57c0 72.3 29.71 134.78 78.07 177.94 8.35 7.51 6.63 11.86 8.05 58.23A19.92 19.92 0 0 0 122 502.31c52.91-23.3 53.59-25.14 62.56-22.7C337.85 521.8 504 423.7 504 248.57 504 110.34 396.59 8 256.55 8zm149.24 185.13l-73 115.57a37.37 37.37 0 0 1-53.91 9.93l-58.08-43.47a15 15 0 0 0-18 0l-78.37 59.44c-10.46 7.93-24.16-4.6-17.11-15.67l73-115.57a37.36 37.36 0 0 1 53.91-9.93l58.06 43.46a15 15 0 0 0 18 0l78.41-59.38c10.44-7.98 24.14 4.54 17.09 15.62z"],"in":[448,512,"M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z"],"P":[384,512,"M204 6.5C101.4 6.5 0 74.9 0 185.6 0 256 39.6 296 63.6 296c9.9 0 15.6-27.6 15.6-35.4 0-9.3-23.7-29.1-23.7-67.8 0-80.4 61.2-137.4 140.4-137.4 68.1 0 118.5 38.7 118.5 109.8 0 53.1-21.3 152.7-90.3 152.7-24.9 0-46.2-18-46.2-43.8 0-37.8 26.4-74.4 26.4-113.4 0-66.2-93.9-54.2-93.9 25.8 0 16.8 2.1 35.4 9.6 50.7-13.8 59.4-42 147.9-42 209.1 0 18.9 2.7 37.5 4.5 56.4 3.4 3.8 1.7 3.4 6.9 1.5 50.4-69 48.6-82.5 71.4-172.8 12.3 23.4 44.1 36 69.3 36 106.2 0 153.9-103.5 153.9-196.8C384 71.3 298.2 6.5 204 6.5z"],"game":[640,512,"M524.531,69.836a1.5,1.5,0,0,0-.764-.7A485.065,485.065,0,0,0,404.081,32.03a1.816,1.816,0,0,0-1.923.91,337.461,337.461,0,0,0-14.9,30.6,447.848,447.848,0,0,0-134.426,0,309.541,309.541,0,0,0-15.135-30.6,1.89,1.89,0,0,0-1.924-.91A483.689,483.689,0,0,0,116.085,69.137a1.712,1.712,0,0,0-.788.676C39.068,183.651,18.186,294.69,28.43,404.354a2.016,2.016,0,0,0,.765,1.375A487.666,487.666,0,0,0,176.02,479.918a1.9,1.9,0,0,0,2.063-.676A348.2,348.2,0,0,0,208.12,430.4a1.86,1.86,0,0,0-1.019-2.588,321.173,321.173,0,0,1-45.868-21.853,1.885,1.885,0,0,1-.185-3.126c3.082-2.309,6.166-4.711,9.109-7.137a1.819,1.819,0,0,1,1.9-.256c96.229,43.917,200.41,43.917,295.5,0a1.812,1.812,0,0,1,1.924.233c2.944,2.426,6.027,4.851,9.132,7.16a1.884,1.884,0,0,1-.162,3.126,301.407,301.407,0,0,1-45.89,21.83,1.875,1.875,0,0,0-1,2.611,391.055,391.055,0,0,0,30.014,48.815,1.864,1.864,0,0,0,2.063.7A486.048,486.048,0,0,0,610.7,405.729a1.882,1.882,0,0,0,.765-1.352C623.729,277.594,590.933,167.465,524.531,69.836ZM222.491,337.58c-28.972,0-52.844-26.587-52.844-59.239S193.056,219.1,222.491,219.1c29.665,0,53.306,26.82,52.843,59.239C275.334,310.993,251.924,337.58,222.491,337.58Zm195.38,0c-28.971,0-52.843-26.587-52.843-59.239S388.437,219.1,417.871,219.1c29.667,0,53.307,26.82,52.844,59.239C470.715,310.993,447.538,337.58,417.871,337.58Z"],"R":[512,512,"M373 138.6c-25.2 0-46.3-17.5-51.9-41l0 0c-30.6 4.3-54.2 30.7-54.2 62.4l0 .2c47.4 1.8 90.6 15.1 124.9 36.3c12.6-9.7 28.4-15.5 45.5-15.5c41.3 0 74.7 33.4 74.7 74.7c0 29.8-17.4 55.5-42.7 67.5c-2.4 86.8-97 156.6-213.2 156.6S45.5 410.1 43 323.4C17.6 311.5 0 285.7 0 255.7c0-41.3 33.4-74.7 74.7-74.7c17.2 0 33 5.8 45.7 15.6c34-21.1 76.8-34.4 123.7-36.4l0-.3c0-44.3 33.7-80.9 76.8-85.5C325.8 50.2 347.2 32 373 32c29.4 0 53.3 23.9 53.3 53.3s-23.9 53.3-53.3 53.3zM157.5 255.3c-20.9 0-38.9 20.8-40.2 47.9s17.1 38.1 38 38.1s36.6-9.8 37.8-36.9s-14.7-49.1-35.7-49.1zM395 303.1c-1.2-27.1-19.2-47.9-40.2-47.9s-36.9 22-35.7 49.1c1.2 27.1 16.9 36.9 37.8 36.9s39.3-11 38-38.1zm-60.1 70.8c1.5-3.6-1-7.7-4.9-8.1c-23-2.3-47.9-3.6-73.8-3.6s-50.8 1.3-73.8 3.6c-3.9 .4-6.4 4.5-4.9 8.1c12.9 30.8 43.3 52.4 78.7 52.4s65.8-21.6 78.7-52.4z"],"T":[512,512,"M391.17,103.47H352.54v109.7h38.63ZM285,103H246.37V212.75H285ZM120.83,0,24.31,91.42V420.58H140.14V512l96.53-91.42h77.25L487.69,256V0ZM449.07,237.75l-77.22,73.12H294.61l-67.6,64v-64H140.14V36.58H449.07Z"],"f":[320,512,"M80 299.3V512H196V299.3h86.5l18-97.8H196V166.9c0-51.7 20.3-71.5 72.7-71.5c16.3 0 29.4 .4 37 1.2V7.9C291.4 4 256.4 0 236.2 0C129.3 0 80 50.5 80 159.4v42.1H14v97.8H80z"],"◎":[448,512,"M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"],"♪":[448,512,"M448,209.91a210.06,210.06,0,0,1-122.77-39.25V349.38A162.55,162.55,0,1,1,185,188.31V278.2a74.62,74.62,0,1,0,52.23,71.18V0l88,0a121.18,121.18,0,0,0,1.86,22.17h0A122.18,122.18,0,0,0,381,102.39a121.43,121.43,0,0,0,67,20.14Z"]}
function TeoSocialGlyph({size=19,kind}:{size?:number;kind:string}) {
  const brand=teoBrandPaths[kind]
  if(!brand)return null
  const [w,h,d]=brand
  return <svg width={size} height={size} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" fill="currentColor"><path d={d}/></svg>
}

export default function PublicFooter() {
  const { language, toggleLanguage } = useLanguage()
  const { pathname } = useLocation()
  const ar = language === 'ar'
  const t = (a: string, f: string) => ar ? a : f
  const [content,setContent]=useState<{pages:Record<string,unknown>[];faq:Record<string,unknown>[];sections:Record<string,unknown>[];links:Record<string,unknown>[];settings:Record<string,unknown>}>({pages:[],faq:[],sections:[],links:[],settings:{}})
  const [unread,setUnread]=useState(0)
  useEffect(() => {
    let live = true, busy = false
    async function load() {
      if (!live || busy || document.visibilityState === 'hidden') return
      busy = true
      try {
        const [p,f,s,l,c,n] = await Promise.all([supabase.from('teo_store_pages').select('slug,title_ar,title_fr').eq('active',true),supabase.from('teo_store_faq').select('*').eq('active',true).order('sort_order'),supabase.from('teo_footer_sections').select('*').eq('active',true).order('sort_order'),supabase.from('teo_footer_links').select('*').eq('active',true).order('sort_order'),supabase.from('teo_footer_settings').select('*'),supabase.from('teo_support_notifications').select('id',{count:'exact',head:true}).eq('is_read',false)])
        if (!live) return
        setContent(previous => ({
          pages: p.error ? previous.pages : p.data || [],
          faq: f.error ? previous.faq : f.data || [],
          sections: s.error ? previous.sections : s.data || [],
          links: l.error ? previous.links : l.data || [],
          settings: c.error ? previous.settings : Object.fromEntries((c.data || []).map(x => [x.key,x.value])),
        }))
        if (!n.error) setUnread(n.count || 0)
      } catch { /* Preserve last successful data during transient failures. */ }
      finally { busy = false }
    }
    const refresh = () => { void load() }
    refresh()
    const timer = window.setInterval(refresh, 30000)
    document.addEventListener('visibilitychange', refresh)
    return () => { live = false; clearInterval(timer); document.removeEventListener('visibilitychange', refresh) }
  }, [])
  const [settings, setSettings] = useState<Record<string, unknown>>({})
  const [supportOpen, setSupportOpen] = useState(false)
  useEffect(() => {
    if (!supportOpen) return
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setSupportOpen(false) }
    window.addEventListener("keydown", close)
    return () => window.removeEventListener("keydown", close)
  }, [supportOpen])
  const [logoFailed, setLogoFailed] = useState(false)
  useEffect(() => {
    let alive = true, busy = false
    async function load() {
      if (!alive || busy || document.visibilityState === 'hidden') return
      busy = true
      try {
      const s = await (
        supabase.from('app_settings').select('setting_key,setting_value').in('setting_key', ['store', 'support', 'footer_public'])
      )
      if (!alive) return
      if (!s.error) setSettings(Object.fromEntries((s.data ?? []).map(row => [row.setting_key, row.setting_value])))
      } catch { /* Retain previous settings and payment methods on failure. */ }
      finally { busy = false }
    }
    void load()
    const channel = supabase.channel('public-footer-settings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'app_settings' }, () => { void load() }).subscribe()
    const refresh = () => { void load() }
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    const paymentTimer = window.setInterval(refresh, 15000)
    return () => { clearInterval(paymentTimer); alive = false; window.removeEventListener('focus', refresh); document.removeEventListener('visibilitychange', refresh); void supabase.removeChannel(channel) }
  }, [])
  const store = obj(settings.store), support = obj(settings.support)
  const footer = obj(settings.footer_public)
  const safeUrl = (value: unknown) => { try { const u = new URL(str(value)); return u.protocol === 'https:' ? u.href : '' } catch { return '' } }
  const socials = [
    {label:'Facebook', icon:Facebook, href:safeUrl(obj(content.settings.socials).facebook)||safeUrl(footer.facebook), color:'#1877f2'},
    {label:'TikTok', icon:TikTok, href:safeUrl(obj(content.settings.socials).tiktok)||safeUrl(footer.tiktok), color:'#111827'},
    {label:'Instagram', icon:Instagram, href:safeUrl(obj(content.settings.socials).instagram)||safeUrl(footer.instagram), color:'#c13584'},
    {label:'WhatsApp', icon:MessageCircle, href:safeUrl(obj(content.settings.socials).whatsapp), color:'#25d366'},
    {label:'Telegram', icon:Send, href:safeUrl(obj(content.settings.socials).telegram), color:'#229ed9'},
    {label:'YouTube', icon:Play, href:safeUrl(obj(content.settings.socials).youtube), color:'#ff0000'},
  
    {label:"Snapchat", icon:({size=19}:{size?:number})=><TeoSocialGlyph size={size} kind="ghost"/>, href:safeUrl(obj(content.settings.socials)["snapchat"]), color:"#fffc00"},
    {label:"Chaîne WhatsApp", icon:({size=19}:{size?:number})=><TeoSocialGlyph size={size} kind="channel"/>, href:safeUrl(obj(content.settings.socials)["whatsappChannel"]), color:"#16894a"},
    {label:"X / Twitter", icon:({size=19}:{size?:number})=><TeoSocialGlyph size={size} kind="X"/>, href:safeUrl(obj(content.settings.socials)["x"]), color:"#111827"},
    {label:"Threads", icon:({size=19}:{size?:number})=><TeoSocialGlyph size={size} kind="@"/>, href:safeUrl(obj(content.settings.socials)["threads"]), color:"#111827"},
    {label:"Messenger", icon:({size=19}:{size?:number})=><TeoSocialGlyph size={size} kind="bolt"/>, href:safeUrl(obj(content.settings.socials)["messenger"]), color:"#2463eb"},
    {label:"LinkedIn", icon:({size=19}:{size?:number})=><TeoSocialGlyph size={size} kind="in"/>, href:safeUrl(obj(content.settings.socials)["linkedin"]), color:"#0a66c2"},
    {label:"Pinterest", icon:({size=19}:{size?:number})=><TeoSocialGlyph size={size} kind="P"/>, href:safeUrl(obj(content.settings.socials)["pinterest"]), color:"#bd081c"},
    {label:"Discord", icon:({size=19}:{size?:number})=><TeoSocialGlyph size={size} kind="game"/>, href:safeUrl(obj(content.settings.socials)["discord"]), color:"#5865f2"},
    {label:"Reddit", icon:({size=19}:{size?:number})=><TeoSocialGlyph size={size} kind="R"/>, href:safeUrl(obj(content.settings.socials)["reddit"]), color:"#d93900"},
    {label:"Twitch", icon:({size=19}:{size?:number})=><TeoSocialGlyph size={size} kind="T"/>, href:safeUrl(obj(content.settings.socials)["twitch"]), color:"#9146ff"},
  ].filter(item => item.href)
  const [dark,setDark]=useState(()=>document.documentElement.dataset.teoTheme==='dark')
  useEffect(()=>{const sync=()=>setDark(document.documentElement.dataset.teoTheme==='dark');const observer=new MutationObserver(sync);observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-teo-theme']});return()=>observer.disconnect()},[])
  const name = str(store.storeName) || 'TEO STORE'
  const customFooterLogo = safeUrl(obj(content.settings.general).logoUrl)||safeUrl(store.logoFooterUrl)
  const dayLogo = safeUrl(store.logoUrl), nightLogo = safeUrl(store.logoDarkUrl)
  const logo = dark ? (customFooterLogo || nightLogo || dayLogo) : (dayLogo || customFooterLogo || nightLogo)
  const logoTone = dark ? (!customFooterLogo && !nightLogo && dayLogo ? 'light' : 'default') : (!dayLogo && logo ? 'dark' : 'default')
  useEffect(() => { setLogoFailed(false) }, [logo])
  const email = str(obj(content.settings.support).email)||str(support.email)
  const emailHref = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? `mailto:${email}` : ''
  
  const chatPath = "/assistance"
  const chatReady = obj(content.settings.support).chatEnabled === true
  const [showTop, setShowTop] = useState(false)
  useEffect(() => { const update = () => setShowTop(window.scrollY > 500); update(); window.addEventListener('scroll', update, { passive: true }); return () => window.removeEventListener('scroll', update) }, [])
  const general = obj(content.settings.general), supportConfig = obj(content.settings.support)
  const faq = content.faq.map(q=>({question:str(ar?q.question_ar:q.question_fr),answer:str(ar?q.answer_ar:q.answer_fr)}))
  const seen = new Set<string>()
  const items = content.links.flatMap(l=>{
    const target=str(l.target),kind=str(l.link_type)
    if(!content.sections.some(s=>s.id===l.section_id))return []
    const to=kind==='page'&&content.pages.some(p=>p.slug===target)?'/information/'+target:kind==='action'&&target==='faq'&&faq.length?'/information/faq':kind==='external'?safeUrl(target):''
    if(!to||seen.has(to)||/(?:\/esim(?:[/?#]|$)|#esim(?:[/?#]|$))/i.test(to)||/\be[ -]?sim\b|TEO[ -]?MARKET/i.test(str(l.label_fr)+' '+str(l.label_ar)+' '+to))return [];seen.add(to)
    return [{label:str(ar?l.label_ar:l.label_fr),to}]
  })
  const legal=items.filter(x=>['about','terms','privacy','warranty','refund'].some(k=>x.to==='/information/'+k))
  const useful=items.filter(x=>!legal.includes(x))
  const groups=[{key:'legal',title:t('معلومات وسياسات','Informations'),items:legal},{key:'useful',title:t('روابط مفيدة','Liens utiles'),items:useful}].filter(g=>g.items.length)
  const enabled = supportConfig.enabled === true
  const [now,setNow] = useState(Date.now())
  useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),30000);return()=>window.clearInterval(timer)},[])
  useEffect(()=>{setSupportOpen(false)},[pathname,enabled])
  const withinHours = (()=>{
    try {
      const parts = new Intl.DateTimeFormat('en-GB',{timeZone:str(supportConfig.timezone)||'Africa/Nouakchott',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(now))
      const part=(key:string)=>parts.find(p=>p.type===key)?.value||''
      const day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(part('weekday'))
      const days=Array.isArray(supportConfig.workingDays)?supportConfig.workingDays:[0,1,2,3,4,5,6]
      const start=str(supportConfig.openingTime),end=str(supportConfig.closingTime),time=part('hour')+':'+part('minute')
      if(!/^\d{2}:\d{2}$/.test(start)||!/^\d{2}:\d{2}$/.test(end))return days.includes(day)
      return start<=end ? days.includes(day)&&time>=start&&time<end : (days.includes(day)&&time>=start)||(days.includes((day+6)%7)&&time<end)
    }catch{return false}
  })()
  const online=enabled&&supportConfig.online===true&&withinHours
  const purchasePage=/^\/(?:commande(?:\/|$)|panier(?:\/|$)|services-numeriques\/[^/]+\/commande(?:\/|$)|esim\/[^/]+\/commande(?:\/|$)|tech\/(?:panier|commande)(?:\/|$))/.test(pathname)
  const hideFloating=/^\/tech(?:\/|$)/.test(pathname)||purchasePage||/^\/assistance(?:\/|$)/.test(pathname)
  const teoAssistant=useDesktopAssistant(enabled&&!hideFloating,supportOpen,ar,pathname)
  const browseFooter = pathname === '/' || pathname.replace(/\/+$/, '') === '/services-numeriques'
  const quickCategories = [
    {key:'popular',label:t('الأكثر طلبًا','Les plus demandés')},
    {key:'ai',label:t('الذكاء الاصطناعي','Intelligence artificielle')},
    {key:'gaming',label:t('الألعاب والشحن','Jeux & recharges')},
    {key:'streaming',label:t('الترفيه','Divertissement')},
    {key:'gift-cards',label:t('البطاقات الرقمية','Cartes numériques')},
  ]
  return <footer className="teo-footer-v1" data-footer-theme={dark?'dark':'light'} dir={ar ? 'rtl' : 'ltr'}>
    {browseFooter && general.enabled!==false && <>
      <div className="teo-footer-art"><picture>
        <source media="(min-width: 1024px)" srcSet={import.meta.env.BASE_URL+'teo-footer/footer-ensemble.webp'} />
        <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" aria-hidden="true" loading="lazy" decoding="async" width={1050} height={351} />
      </picture></div>
      <div className="teo-footer-mini-strip" aria-label={t('خدمات المتجر','Services de la boutique')}>
        <span><Globe size={14}/>{t('الدفع بالأوقية','Paiement MRU')}</span>
        <Link to="/profil?section=orders"><PackageSearch size={14}/>{t('تتبع الطلب','Suivi commande')}</Link>
        {enabled&&<Link to="/assistance"><Headphones size={14}/>{t('المساعدة','Assistance')}</Link>}
      </div>
    </>}
    {general.enabled!==false && <div className="teo-footer-panel">
      <Container className="teo-footer-container">
        <div className="teo-footer-main">
          <section className="teo-footer-brand-section">
            <Link to="/" className="teo-footer-brand">
              {logo && !logoFailed ? <img src={logo} alt="" onError={()=>setLogoFailed(true)} className="teo-footer-logo" data-logo-tone={logoTone} /> : <span className="teo-footer-logo-fallback" aria-hidden="true">T</span>}
              <span className="teo-footer-name">{name}</span>
            </Link>
            <p className="teo-footer-description">{str(ar ? obj(content.settings.general).descriptionAr : obj(content.settings.general).descriptionFr) || str(ar ? store.sloganAr : store.sloganFr) || t('خدمات رقمية بسيطة وسريعة','Services numériques simples et rapides')}</p>
            {general.showSocials!==false && socials.length>0 && <nav className="teo-footer-socials" aria-label={t('شبكات التواصل الاجتماعي','Réseaux sociaux')}>{socials.map(({label,icon:Icon,href})=><a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}><Icon size={19}/></a>)}</nav>}
            {enabled && <Link className="teo-footer-help" to="/assistance"><span className="teo-footer-help-icon"><Headphones size={22}/></span><span><strong>{t('هل تحتاج إلى مساعدة؟','Besoin d’aide ?')}</strong><small>{t('مركز المساعدة','Centre d’assistance')}</small></span><span className="teo-footer-help-arrow" aria-hidden="true"/></Link>}
          </section>
          <div className="teo-footer-links">
            {groups.map(({key,title,items})=><section key={key} className="teo-footer-group">
              <h2>{title}</h2>
              <nav aria-label={title}>{items.map(({label,to})=>to.startsWith('/')?<Link key={to} to={to}>{label}</Link>:<a key={to} href={to} target="_blank" rel="noopener noreferrer">{label}</a>)}</nav>
            </section>)}
            {browseFooter && <section className="teo-footer-group teo-footer-explore">
              <h2>{t('استكشف المتجر','Explorer la boutique')}</h2>
              <nav aria-label={t('أقسام المتجر','Catégories de la boutique')}>{quickCategories.map(({key,label})=><Link key={key} to={'/services-numeriques?category='+key}>{label}</Link>)}</nav>
            </section>}
          </div>
        </div>
        <div className="teo-footer-bottom">
          <div className="teo-footer-locale"><span><Globe size={15}/>{t('موريتانيا · أوقية جديدة','Mauritanie · MRU')}</span>{general.showLanguage!==false&&<button type="button" onClick={toggleLanguage}>{ar?'Français':'العربية'}</button>}</div>
          <p>© {new Date().getFullYear()} {name} · {t('جميع الحقوق محفوظة','Tous droits réservés')}</p>
        </div>
      </Container>
    </div>}
    {typeof document!=='undefined'&&createPortal(<div ref={teoAssistant.ref} data-teo-assistant-portal="v3" dir={ar?'rtl':'ltr'} data-teo-assistant-host data-teo-assistant-visible={!hideFloating} data-teo-assistant-active={enabled&&!hideFloating} data-teo-assistant-mini={teoAssistant.mini} className={`fixed z-40 flex flex-col items-end gap-2 ${hideFloating ? 'hidden' : ''}`} style={{insetInlineEnd:12,bottom:'calc(16px + env(safe-area-inset-bottom, 0px))'}}>
      {enabled && supportOpen && <section id="teo-support-menu" aria-label={t('مساعد TEO','Assistant TEO')} className="teo-support-compact" data-theme={dark?'dark':'light'}>
        <div className="teo-support-heading">
          <span className="teo-support-avatar"><Headphones size={19}/></span>
          <div className="teo-support-heading-text"><strong>{t('مساعد TEO','Assistant TEO')}</strong><span className="teo-support-status" data-online={online}><i aria-hidden="true"/>{online?t('الدعم متاح الآن','Support en ligne'):t('الدعم غير متصل','Support hors ligne')}</span></div>
          <button type="button" onClick={()=>setSupportOpen(false)} aria-label={t('إغلاق','Fermer')} className="teo-support-close"><X size={18}/></button>
        </div>
        <div className="teo-support-body">
          <p className="teo-support-welcome">{str(ar?supportConfig.welcomeAr:supportConfig.welcomeFr)||t('كيف يمكننا مساعدتك؟','Comment pouvons-nous vous aider ?')}</p>
          {chatReady && <Link to={chatPath} onClick={e=>{setSupportOpen(false);if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();window.dispatchEvent(new Event('teo-open-chat'))}}} className="teo-support-action primary"><MessageCircle size={17}/><span>{t('راسل خدمة الزبناء','Contacter le support')}</span></Link>}
          <Link to="/profil?section=orders" onClick={()=>setSupportOpen(false)} className="teo-support-action"><PackageSearch size={17}/><span>{t('تتبع طلباتي','Suivre mes commandes')}</span></Link>
          {chatReady && <Link to="/assistance?category=warranty" onClick={()=>setSupportOpen(false)} className="teo-support-action"><Headphones size={17}/><span>{t('طلب الضمان','Demande de garantie')}</span></Link>}
          {supportConfig.emailEnabled===true && emailHref && <a href={emailHref} className="teo-support-action"><Mail size={17}/><span>{t('راسلنا بالبريد الإلكتروني','Nous écrire par e-mail')}</span></a>}
          {!chatReady && <p className="teo-support-note">{t('المحادثة المباشرة غير متاحة حاليًا.','La messagerie directe n’est pas disponible actuellement.')}</p>}
          {faq.length>0 && <details className="teo-support-faq"><summary>{t('الأسئلة الشائعة','Questions fréquentes')}</summary><div className="teo-support-faq-list">{faq.map((q,i)=><details key={i}><summary>{q.question}</summary><p>{q.answer}</p></details>)}</div></details>}
          {str(ar?footer.supportHoursAr:footer.supportHoursFr)?<p className="teo-support-note">{str(ar?footer.supportHoursAr:footer.supportHoursFr)}</p>:str(supportConfig.openingTime)&&str(supportConfig.closingTime)&&<p className="teo-support-note">{t('مواعيد الدعم','Horaires du support')} : {str(supportConfig.openingTime)}–{str(supportConfig.closingTime)}</p>}
        </div>
      </section>}
      {general.showBackToTop!==false && !supportOpen && showTop && <button data-teo-backtop type="button" aria-label={t('العودة إلى الأعلى','Retour en haut')} onClick={()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})} className="flex h-10 w-10 items-center justify-center rounded-full shadow-lg" style={{background:dark?'#1e293b':'#f1f5f9',color:dark?'#fff':'#0f172a'}}><ArrowUp size={19}/></button>}
      {enabled && !hideFloating && <button data-teo-assistant-launcher type="button" aria-expanded={supportOpen} aria-controls={supportOpen?'teo-support-menu':undefined} aria-label={t('خدمة الزبناء','Service client')} onClick={()=>setSupportOpen(v=>!v)} className="relative flex h-11 w-11 items-center justify-center rounded-full shadow-xl sm:h-12 sm:w-12" style={{background:'#2563eb',color:'#fff'}}>{<><span className="teo-desktop-assistant-headset">{supportOpen?<X size={23}/>:<Headphones size={24}/>}</span><DesktopAssistantFace/></>} {unread>0&&<span className="absolute -top-2 -end-2 rounded-full bg-red-600 px-2 text-xs">{unread>99?'99+':unread}</span>}</button>}
      {enabled&&!supportOpen&&<button type="button" className="teo-desktop-assistant-toggle" aria-pressed={teoAssistant.mini} aria-label={teoAssistant.mini?t("إظهار شخصية المساعدة","Afficher le personnage"):t("تصغير شخصية المساعدة","Réduire le personnage")} title={teoAssistant.mini?t("إظهار الشخصية","Afficher le personnage"):t("تصغير الشخصية","Réduire le personnage")} onClick={teoAssistant.toggleMini}>{teoAssistant.mini?"+":"−"}</button>}
    </div>,document.body)}
  </footer>
}
