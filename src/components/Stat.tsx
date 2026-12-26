import { useEffect, useState } from 'react';
import CountUp, { type CountUpProps } from './reactbits/CountUp';

// The final number is in the HTML. It only becomes a counter once the page is live.
export default function Stat({ text, ...count }: { text: string } & CountUpProps) {
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  return live ? <CountUp duration={1.6} {...count} /> : <span>{text}</span>;
}
