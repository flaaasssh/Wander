# WANDER — Photography & attribution guidelines

## Prototype photographic identity

WANDER is a geographically precise travel platform, not a generic inspiration board. Its photography must tell the truth about the location depicted.

- **Exact location:** A photograph whose Commons description identifies the exact named place (e.g. Silver Beach, Fisherman's Village, Phuket Old Town).
- **Destination / area:** A photograph of the surrounding district or island (e.g. a Samui coastline on a resort page). It MUST be labelled "Destination image · not venue" and never credited as the venue itself.
- **No verified venue photo:** Do not replace the gap with a photo of an unrelated hotel, restaurant, pool or rooftop that misrepresents the named venue. Ask the creator, business or photographer for approved, credited imagery.
- **People:** The fictional demo creator accounts must never have an arbitrary person's photograph passed off as their portrait. Use scenic area imagery and label the fictional profiles until genuine contributors submit approved images.

## Rights manifest

All photographic URLs now resolve through `src/media-rights.ts` and can be examined in the live `/credits` screen. Each catalogue record contains:
- Source file title and Wikimedia Commons original-page URL
- Photographer
- Exact Creative Commons licence and link
- Whether the original depicts the exact place or is area photography
- Display-crop disclosure (some photo frames crop rather than show the full source)

For CC BY and CC BY-SA images, attribution and licence links are visible on place cards, destination details and the credits page. Keep original licence terms and change/crop disclosure. The site is not endorsed by these photographers.

## Production photo pipeline

1. Obtain photo upload consent and a publication licence from participating creators and hospitality partners; record credit preference, original source, copyright holder and location ID.
2. Verify actual subject/location before promoting an image as venue-specific. Review quality, resolution, permission to crop and any branded/private material.
3. Produce approved responsive derivatives (AVIF/WebP/JPEG) and deliver from an appropriately licensed CDN/storage service with consistent image ratios and focal points.
4. Store focal point, alt text, geographic identity, source, upload timestamp, rights, licence and permission status in the shared database.
5. Add reporting/removal and re-review workflow. Unverified images must never appear as exact venue photography.

## Image standards

- Cover: 2:1 or wider with legible dark-on-photo editorial typography; never lose the subject to a severe crop.
- Place hero: minimum 1600px wide approved source where available.
- Cards: 3:2 or 4:3 crop with a documented focal point.
- Deliver JPEG/WebP optimisation and image loading fallbacks, not a flash of broken images.
- Keep layouts clean: forest green, cream, carefully graded overlays and consistent concise location captions.
- Audit image URLs and Creative Commons licensing before each public marketing release.

This prototype currently hotlinks Wikimedia Commons originals via their file redirect rather than serving its own managed image CDN. At scale, migrate to permissioned storage and review Wikimedia's reuse and automated request guidance.
