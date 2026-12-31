const EFC_MEDIA_SUPABASE_URL = 'https://plkdyvtriajpzcfgtwzp.supabase.co';
const EFC_MEDIA_SUPABASE_KEY = 'sb_publishable_CwFNrWSrhLKURZIk_-yt1A_ZVpFHEwf';

const EFC_MEDIA_FALLBACK_ITEMS = [
    { type: 'image', src: 'assets/images/media/coach.jpg', label: 'THE COLLECTIVE', caption: 'One standard. One community. Forward together.' },
    { type: 'image', src: 'assets/images/media/gallery2.jpg', label: 'TRAINING IN MOTION', caption: 'Every rep carries the room forward.' },
    { type: 'image', src: 'assets/images/media/gallery3.jpg', label: 'THE PEOPLE', caption: 'Real people choosing more from themselves.' },
    { type: 'image', src: 'assets/images/media/gallery4.jpg', label: 'THE WORK', caption: 'The pace is earned together.' },
    { type: 'image', src: 'assets/images/media/gallery5.jpg', label: 'COMMUNITY', caption: 'Different paths. A shared standard.' },
    { type: 'image', src: 'assets/images/media/gallery6.jpg', label: 'ECHELON DAYS', caption: 'Show up. Lock in. Keep building.' },
    { type: 'image', src: 'assets/images/media/gallery7.jpg', label: 'THE COLLECTIVE', caption: 'Accountability looks good on us.' },
    { type: 'image', src: 'assets/images/media/gallery8.jpg', label: 'MOMENTUM', caption: 'Energy that stays with you after the session.' },
    { type: 'image', src: 'assets/images/media/gallery9.jpg', label: 'AFTER HOURS', caption: 'Discipline carries beyond the workout.' }
];

function publicMediaUrl(client, path) {
    return client.storage.from('site-media').getPublicUrl(path).data.publicUrl;
}

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('efc-media-carousel');
    if (!root) return;
    const client = window.supabase?.createClient(EFC_MEDIA_SUPABASE_URL, EFC_MEDIA_SUPABASE_KEY);
    let items = EFC_MEDIA_FALLBACK_ITEMS;
    if (client) {
        const { data, error } = await client.from('site_media_items').select('media_type,title,caption,storage_path,poster_path,sort_order,created_at').eq('published', true).order('sort_order', { ascending: true }).order('created_at', { ascending: false }).limit(30);
        if (!error && data?.length) {
            items = data.map((item) => ({
                type: item.media_type,
                src: publicMediaUrl(client, item.storage_path),
                poster: item.poster_path ? publicMediaUrl(client, item.poster_path) : '',
                label: item.title || 'ECHELON IN MOTION',
                caption: item.caption || 'The work is personal. The standard stays high.'
            }));
        }
    }

    // A swipe row: each photo or video is its own card with its caption
    // laid over the bottom, the next card peeks in from the right, and
    // see-through arrows sit at the edges as a swipe hint.
    const wrap = document.createElement('div'); wrap.className = 'gallery-swipe';
    const track = document.createElement('div'); track.className = 'gallery-track';
    items.forEach((item, index) => {
        const card = document.createElement('figure'); card.className = 'gallery-card';
        const visual = document.createElement('div'); visual.className = 'gallery-visual';
        if (item.type === 'video') {
            const video = document.createElement('video'); video.src = item.src; video.poster = item.poster || ''; video.controls = true; video.preload = 'metadata'; video.playsInline = true; visual.append(video);
        } else {
            const picture = document.createElement('picture');
            const webpMatch = item.src.match(/\.(jpe?g|png)$/i);
            if (webpMatch) {
                const source = document.createElement('source');
                source.srcset = item.src.slice(0, -webpMatch[0].length) + '.webp';
                source.type = 'image/webp';
                picture.append(source);
            }
            const image = document.createElement('img'); image.src = item.src; image.alt = item.label; image.loading = index < 2 ? 'eager' : 'lazy'; picture.append(image);
            visual.append(picture);
        }
        const caption = document.createElement('figcaption'); caption.className = 'gallery-caption';
        const tag = document.createElement('span'); tag.textContent = item.label;
        const text = document.createElement('p'); text.textContent = item.caption;
        caption.append(tag, text);
        card.append(visual, caption);
        track.append(card);
    });
    const prev = document.createElement('button'); prev.type = 'button'; prev.className = 'gallery-hint gallery-hint-prev'; prev.setAttribute('aria-label', 'Previous'); prev.textContent = '‹';
    const next = document.createElement('button'); next.type = 'button'; next.className = 'gallery-hint gallery-hint-next'; next.setAttribute('aria-label', 'Next'); next.textContent = '›';
    const count = document.createElement('p'); count.className = 'gallery-count';
    wrap.append(prev, track, next);
    root.replaceChildren(wrap, count);

    const step = () => (track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 14 : 300);
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    const updateCount = () => {
        const index = Math.min(items.length - 1, Math.round(track.scrollLeft / step()));
        count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}  ·  SWIPE FOR MORE`;
    };
    track.addEventListener('scroll', () => window.requestAnimationFrame(updateCount), { passive: true });
    updateCount();
});
