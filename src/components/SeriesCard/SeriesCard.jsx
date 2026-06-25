'use client'

import Link from 'next/link'
import { toPublicAsset } from '@/lib/gameRoutes'

export default function SeriesCard({ series, variant = 'horizontal' }) {
	const slug = series?.slug || series?.id
	const title = series?.title || series?.name || 'Серия игр'
	const image =
		variant === 'vertical'
			? toPublicAsset(series?.imgW || series?.verticalImageUrl || series?.image || series?.imgH)
			: toPublicAsset(series?.imgH || series?.horizontalImageUrl || series?.image || series?.imgW)

	if (!slug) {
		return (
			<article className={`seriesMiniCard seriesMiniCard_${variant}`}>
				<div className="seriesMiniCard__banner">{image ? <img src={image} alt={title} /> : null}</div>
				<div className="seriesMiniCard__info txt">{title}</div>
			</article>
		)
	}

	return (
		<Link href={`/series/${slug}`} className={`seriesMiniCard seriesMiniCard_${variant}`} title={title}>
			<div className="seriesMiniCard__banner">{image ? <img src={image} alt={title} /> : null}</div>
			<div className="seriesMiniCard__info txt">{title}</div>
		</Link>
	)
}
