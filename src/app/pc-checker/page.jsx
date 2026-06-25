'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useShop } from '@/context/ShopContext'
import { checkGameCompatibilityWithPreferences, groupCompatibilityResults, scoreGamePreference } from '@/lib/pcCompatibility'
import { gameHref, toPublicAsset } from '@/lib/gameRoutes'

const initialForm = {
	os: '',
	cpu: '',
	gpu: '',
	ramGb: '',
	storageGb: '',
	directx: '',
	deviceType: 'desktop',
	wish: '',
}

const cpuOptions = [
	'Intel Core i3-6100',
	'Intel Core i3-10100',
	'Intel Core i5-4460',
	'Intel Core i5-8400',
	'Intel Core i5-10400',
	'Intel Core i5-12400',
	'Intel Core i5-13600K',
	'Intel Core i7-6700',
	'Intel Core i7-8700K',
	'Intel Core i7-10700K',
	'Intel Core i7-12700K',
	'Intel Core i7-13700K',
	'Intel Core i9-9900K',
	'Intel Core i9-12900K',
	'Intel Core i9-13900K',
	'AMD Ryzen 3 3200G',
	'AMD Ryzen 5 1600',
	'AMD Ryzen 5 2600',
	'AMD Ryzen 5 3600',
	'AMD Ryzen 5 5600X',
	'AMD Ryzen 5 7600X',
	'AMD Ryzen 7 2700X',
	'AMD Ryzen 7 3700X',
	'AMD Ryzen 7 5800X',
	'AMD Ryzen 7 7800X3D',
	'AMD Ryzen 9 5900X',
	'AMD Ryzen 9 7900X',
]

const gpuOptions = [
	'NVIDIA GeForce GTX 750 Ti',
	'NVIDIA GeForce GTX 960',
	'NVIDIA GeForce GTX 970',
	'NVIDIA GeForce GTX 1050 Ti',
	'NVIDIA GeForce GTX 1060',
	'NVIDIA GeForce GTX 1070',
	'NVIDIA GeForce GTX 1080',
	'NVIDIA GeForce GTX 1650',
	'NVIDIA GeForce GTX 1660 Super',
	'NVIDIA GeForce RTX 2060',
	'NVIDIA GeForce RTX 2070',
	'NVIDIA GeForce RTX 3060',
	'NVIDIA GeForce RTX 3060 Ti',
	'NVIDIA GeForce RTX 3070',
	'NVIDIA GeForce RTX 3080',
	'NVIDIA GeForce RTX 4060',
	'NVIDIA GeForce RTX 4070',
	'NVIDIA GeForce RTX 4080',
	'NVIDIA GeForce RTX 4090',
	'AMD Radeon RX 570',
	'AMD Radeon RX 580',
	'AMD Radeon RX 5500 XT',
	'AMD Radeon RX 5600 XT',
	'AMD Radeon RX 5700 XT',
	'AMD Radeon RX 6600',
	'AMD Radeon RX 6700 XT',
	'AMD Radeon RX 6800 XT',
	'AMD Radeon RX 7600',
	'AMD Radeon RX 7900 XTX',
	'Intel Iris Xe Graphics',
]

const sectionMeta = {
	recommended: {
		title: 'Подходит',
		empty: 'Подходящих игр пока нет.',
	},
	minimum: {
		title: 'Частично подходит',
		empty: 'Игр с частичным совпадением пока нет.',
	},
	unknown: {
		title: 'Недостаточно данных',
		empty: 'Нет игр с неопределенным результатом.',
	},
}

function formatScore(value) {
	return value == null ? '—' : `${Math.max(0, Math.min(100, Math.round(Number(value) || 0)))}%`
}

function ReasonLine({ text }) {
	const parts = String(text || '').split(':')
	if (parts.length < 2) return <div>{text}</div>
	const label = parts.shift().trim()
	const value = parts.join(':').trim()
	return (
		<div className="pcCheckerCard__reasonLine">
			<span className="pcCheckerCard__reasonLabel">{label}:</span>
			<span className="pcCheckerCard__reasonValue">{value}</span>
		</div>
	)
}

function CompatibilityCard({ result }) {
	const { toggleBasket, toggleFavorite, isInBasket, isInFavorite } = useShop()
	const { game } = result
	const image = toPublicAsset(game.imgH || game.imgW)
	const href = gameHref(game)
	const discount = game.oldPrice > 0 ? Math.round(((game.oldPrice - game.newPrice) / game.oldPrice) * 100) : 0
	const pcScore = result.pcScore ?? (result.hasPcInput ? result.score : null)
	const preferenceScore = result.preferenceScore ?? null
	const missingReasons = result.missingData
		.slice(0, 3)
		.map((item) => `${String(item).replace(/^Ваш(?:а|е)?\s+/i, '')}: Нет данных`)

	return (
		<article className={`pcCheckerCard pcCheckerCard_${result.status}`}>
			<Link href={href} className="pcCheckerCard__image">
				{image ? <img src={image} alt={game.name} /> : null}
			</Link>
			<div className="pcCheckerCard__body txt">
				<div className="pcCheckerCard__top">
					<Link href={href} className="pcCheckerCard__title txt">{game.name}</Link>
					<div className="pcCheckerCard__scores" aria-label="Проценты совпадения">
						<div className="pcCheckerCard__scoreBlock" title="Совпадение с ПК">
							<img src="/img/icons/main/svg/pc.svg" alt="" />
							<span>{formatScore(pcScore)}</span>
						</div>
						<div className="pcCheckerCard__scoreBlock" title="Совпадение с пожеланием">
							<img src="/img/icons/main/svg/star_alt.svg" alt="" />
							<span>{formatScore(preferenceScore)}</span>
						</div>
					</div>
				</div>
				<div className="pcCheckerCard__genres">
					{(game.genres || []).slice(0, 4).map((genre) => (
						<span key={genre.slug || genre.id}>{genre.title}</span>
					))}
				</div>
				<div className="pcCheckerCard__reasons">
					{result.reasons.slice(0, 4).map((reason) => (
						<ReasonLine key={reason} text={reason} />
					))}
					{missingReasons.map((reason) => (
						<ReasonLine key={reason} text={reason} />
					))}
				</div>
				<div className="pcCheckerCard__price">
					<span>{game.newPrice} ₽</span>
					{game.oldPrice ? <s>{game.oldPrice} ₽</s> : null}
					{discount ? <b>{discount}%</b> : null}
				</div>
				<div className="pcCheckerCard__actions">
					<button
						type="button"
						className={`pcCheckerCard__button pcCheckerCard__button_blue ${isInBasket(game.id) ? 'pcCheckerCard__button_active' : ''}`}
						onClick={() => toggleBasket(game.id, game.name)}
					>
						{isInBasket(game.id) ? 'В корзине' : 'В корзину'}
					</button>
					<button
						type="button"
						className={`pcCheckerCard__button pcCheckerCard__button_red ${isInFavorite(game.id) ? 'pcCheckerCard__button_active' : ''}`}
						onClick={() => toggleFavorite(game.id, game.name)}
					>
						{isInFavorite(game.id) ? 'В избранном' : 'В избранное'}
					</button>
				</div>
			</div>
		</article>
	)
}

export default function PcCheckerPage() {
	const { games, loading, apiError } = useShop()
	const [form, setForm] = useState(initialForm)
	const [checked, setChecked] = useState(false)
	const hasWish = form.wish.trim().length > 0
	const hasPcInput = Boolean(form.os || form.cpu.trim() || form.gpu.trim() || form.ramGb || form.storageGb || form.directx)
	const canCheck = hasWish || hasPcInput

	const userPc = useMemo(
		() => ({
			...form,
			ramGb: form.ramGb ? Number(form.ramGb) : null,
			storageGb: form.storageGb ? Number(form.storageGb) : null,
			directx: form.directx ? Number(form.directx) : null,
		}),
		[form]
	)

	const grouped = useMemo(() => {
		if (!checked) return groupCompatibilityResults([])
		if (!hasPcInput && hasWish) {
			return groupCompatibilityResults(
				games
					.map((game) => {
						const preference = scoreGamePreference(game, form.wish)
						const status =
							preference.score >= 60
								? 'recommended'
								: preference.score > 0
									? 'minimum'
									: preference.missingData.length
										? 'unknown'
										: 'not_supported'
						return {
							game,
							status,
							score: preference.score,
							reasons: preference.reasons,
							missingData: preference.missingData,
							pcScore: null,
							preferenceScore: preference.score,
							hasPcInput: false,
						}
					})
					.sort((a, b) => b.score - a.score || a.game.name.localeCompare(b.game.name, 'ru'))
			)
		}
		if (!hasPcInput) return groupCompatibilityResults([])
		return groupCompatibilityResults(
			games
				.map((game) => ({
					...checkGameCompatibilityWithPreferences(game, userPc, form.wish),
					hasPcInput: true,
				}))
				.sort((a, b) => b.score - a.score || a.game.name.localeCompare(b.game.name, 'ru'))
		)
	}, [checked, form.wish, games, hasPcInput, hasWish, userPc])

	const displayedGroups = useMemo(() => ({
		recommended: grouped.recommended,
		minimum: grouped.minimum.concat(grouped.not_supported),
		unknown: grouped.unknown,
	}), [grouped])

	const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }))

	const submit = (event) => {
		event.preventDefault()
		setChecked(true)
	}

	const reset = () => {
		setForm(initialForm)
		setChecked(false)
	}

	const resetPc = () => {
		setForm((prev) => ({
			...prev,
			os: initialForm.os,
			cpu: initialForm.cpu,
			gpu: initialForm.gpu,
			ramGb: initialForm.ramGb,
			storageGb: initialForm.storageGb,
			directx: initialForm.directx,
			deviceType: initialForm.deviceType,
		}))
	}

	return (
		<main id="main" className="pcCheckerPage">
			<div className="inner inner_w1405p100">
				<section className="pcCheckerHero">
					<div className="pcCheckerHero__text txt">
						<h1>Подбор игр по параметрам ПК</h1>
						<p>Укажите железо, а мы сравним его с системными требованиями игр из Strapi и покажем, что запустится уверенно, что только на минимальных настройках, а где данных мало.</p>
					</div>
					<Link href="/catalog" className="pcCheckerHero__link txt">Вернуться в каталог</Link>
				</section>

				<form className="pcCheckerForm" onSubmit={submit}>
					<label className="txt">
						<span>Операционная система</span>
						<select value={form.os} onChange={set('os')}>
							<option value="">Не указано</option>
							<option>Windows 11</option>
							<option>Windows 10</option>
							<option>Windows 8</option>
							<option>Windows 7</option>
							<option>macOS</option>
							<option>Linux</option>
						</select>
					</label>
					<label className="txt">
						<span>CPU</span>
						<input
							list="pc-cpu-options"
							value={form.cpu}
							onChange={set('cpu')}
							placeholder="Начните вводить процессор"
						/>
					</label>
					<label className="txt">
						<span>GPU</span>
						<input
							list="pc-gpu-options"
							value={form.gpu}
							onChange={set('gpu')}
							placeholder="Начните вводить видеокарту"
						/>
					</label>
					<label className="txt">
						<span>RAM, GB</span>
						<input type="number" min="1" value={form.ramGb} onChange={set('ramGb')} />
					</label>
					<label className="txt">
						<span>Свободное место, GB</span>
						<input type="number" min="1" value={form.storageGb} onChange={set('storageGb')} />
					</label>
					<label className="txt">
						<span>DirectX</span>
						<select value={form.directx} onChange={set('directx')}>
							<option value="">Не указано</option>
							<option value="12">12</option>
							<option value="11">11</option>
							<option value="10">10</option>
							<option value="9">9</option>
						</select>
					</label>
					<label className="txt">
						<span>Тип устройства</span>
						<select value={form.deviceType} onChange={set('deviceType')}>
							<option value="desktop">Desktop</option>
							<option value="laptop">Laptop</option>
						</select>
					</label>
					<label className="txt pcCheckerForm__wide">
						<span>Пожелания к игре</span>
						<textarea
							value={form.wish}
							onChange={set('wish')}
							placeholder="Например: хочу кооперативный хоррор, открытый мир, RPG, без сложного PvP"
						/>
					</label>
					<div className="pcCheckerForm__actions">
						<button type="submit" className="catalogFilters__button catalogFilters__button_primary txt">Подобрать игры</button>
						<button type="button" className="catalogFilters__button catalogFilters__button_reset txt" onClick={resetPc}>Сбросить ПК</button>
						<button type="button" className="catalogFilters__button catalogFilters__button_reset txt" onClick={reset}>Очистить</button>
					</div>
					<datalist id="pc-cpu-options">
						{cpuOptions.map((item) => (
							<option key={item} value={item} />
						))}
					</datalist>
					<datalist id="pc-gpu-options">
						{gpuOptions.map((item) => (
							<option key={item} value={item} />
						))}
					</datalist>
				</form>

				{loading ? <p className="txt shop-state">Загрузка игр...</p> : null}
				{apiError ? <p className="txt shop-state shop-state_error">{apiError}</p> : null}
				{!checked && !loading ? (
					<p className="txt shop-state">Заполните параметры ПК, пожелания или оба поля сразу, чтобы увидеть подборку.</p>
				) : null}
				{checked && !canCheck ? (
					<p className="txt shop-state">Введите хотя бы параметры ПК или пожелания к игре.</p>
				) : null}

				{checked && canCheck ? (
					<div className="pcCheckerResults">
						{Object.entries(sectionMeta).map(([key, meta]) => (
							<section key={key} className="pcCheckerGroup">
								<h2 className="txt">{meta.title}</h2>
								{displayedGroups[key].length ? (
									<div className="pcCheckerGroup__grid">
										{displayedGroups[key].map((result) => (
											<CompatibilityCard key={`${result.status}-${result.game.id}`} result={result} />
										))}
									</div>
								) : (
									<p className="txt shop-state">{meta.empty}</p>
								)}
							</section>
						))}
					</div>
				) : null}
			</div>
		</main>
	)
}
