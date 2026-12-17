// Hand-cut lettering: every letter gets a small fixed tilt and lift, as if each one
// was cut from paper and pasted down by hand. Deterministic, so server and client agree.
const TILT = [-3, 2, -1.5, 3.5, -2.5, 1, -3.5, 2.5];
const LIFT = [0.02, -0.03, 0.01, -0.02, 0.03, -0.01, 0.025, -0.035];

export function cutoutStyle(i: number): React.CSSProperties {
    return { display: 'inline-block', transform: `translateY(${LIFT[(i * 3) % 8]}em) rotate(${TILT[i % 8]}deg)` };
}

export function Cutout({ text, offset = 0 }: { text: string; offset?: number }) {
    // letters sit in per-word nowrap groups so a line can only break between words
    let n = offset;
    return (
        <>
            {text.split(' ').map((word, w) => (
                <span key={w}>
                    {w > 0 && ' '}
                    <span style={{ whiteSpace: 'nowrap' }}>
                        {word.split('').map((ch, i) => (
                            <span key={i} style={cutoutStyle(n++)}>
                                {ch}
                            </span>
                        ))}
                    </span>
                </span>
            ))}
        </>
    );
}
