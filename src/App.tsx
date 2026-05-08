
import { useState, useEffect, useRef } from 'react';
import './App.css';


function App() {
	const [confirmed, setConfirmed] = useState(false);
	const fireworksRef = useRef<HTMLCanvasElement | null>(null);

	useEffect(() => {
		const canvas = fireworksRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		type Particle = {
			x: number;
			y: number;
			vx: number;
			vy: number;
			alpha: number;
			color: string;
			radius: number;
		};
		let particles: Particle[] = [];
		const colors = ['#ff4242', '#ffd700', '#00eaff', '#ff00cc', '#fff', '#00ff6a'];

		function randomBetween(a: number, b: number): number {
			return a + Math.random() * (b - a);
		}

		function hexToRgb(hex: string) {
			// Remove #
			hex = hex.replace('#', '');
			const bigint = parseInt(hex, 16);
			const r = (bigint >> 16) & 255;
			const g = (bigint >> 8) & 255;
			const b = bigint & 255;
			return { r, g, b };
		}

		function createFirework() {
			if (!canvas) return;
			// Nổ to hơn, phủ toàn bộ chiều rộng/chiều cao canvas
			const x = randomBetween(canvas.width * 0.15, canvas.width * 0.85);
			const y = randomBetween(canvas.height * 0.10, canvas.height * 0.55);
			const color = colors[Math.floor(Math.random() * colors.length)];
			// Giảm số lượng hạt mỗi lần nổ để từng pháo hoa rõ nét hơn
			const count = randomBetween(40, 60);
			for (let i = 0; i < count; i++) {
				const angle = (Math.PI * 2 * i) / count;
				// Tăng tốc độ và bán kính hạt để rõ nét hơn
				const speed = randomBetween(8, 13);
				particles.push({
					x,
					y,
					vx: Math.cos(angle) * speed,
					vy: Math.sin(angle) * speed,
					alpha: 1,
					color,
					radius: randomBetween(5, 8),
				});
			}
		}

		let animationId: number;
		function animate() {
			if (!canvas || !ctx) return;
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			particles.forEach((p) => {
				ctx.save();
				// Fade màu pháo hoa khi mờ dần
				let rgb = p.color.startsWith('#') ? hexToRgb(p.color) : { r: 255, g: 255, b: 255 };
				ctx.globalAlpha = p.alpha;
				// Đậm màu hơn, alpha tối đa 0.95
				ctx.globalAlpha = Math.min(0.95, p.alpha * 1.2);
				ctx.beginPath();
				ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
				// Đậm màu: tăng alpha, dùng màu gốc không pha trắng
				ctx.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${Math.min(0.95, p.alpha * 1.2)})`;
				ctx.shadowColor = p.color;
				ctx.shadowBlur = 64; // shadow lớn hơn, rõ nét hơn
				ctx.fill();
				ctx.restore();
				p.x += p.vx;
				p.y += p.vy;
				p.vy += 0.04; // gravity
				p.alpha -= 0.008; // lâu mờ hơn
				p.alpha -= 0.012; // mờ nhanh hơn để không bị chồng nhiều
			});
			particles = particles.filter((p) => p.alpha > 0);
			// Tăng tần suất pháo hoa nổ
			// Giảm tần suất pháo hoa nổ để mỗi lần nổ rõ hơn
			if (Math.random() < 0.10) createFirework();
			animationId = requestAnimationFrame(animate);
		}

		function handleResize() {
			if (!canvas) return;
			canvas.width = canvas.offsetWidth;
			canvas.height = canvas.offsetHeight;
		}
		handleResize();
		window.addEventListener('resize', handleResize);
		createFirework();
		animate();
		return () => {
			window.removeEventListener('resize', handleResize);
			cancelAnimationFrame(animationId);
		};
	}, []);

	return (
		<div style={{ position: 'relative' }}>
			<canvas
				ref={fireworksRef}
				style={{
					position: 'absolute',
					top: 0,
					left: 0,
					width: '100%',
					height: '100%',
					zIndex: 0,
					pointerEvents: 'none',
				}}
			/>
			<div className="invitation-card" style={{ position: 'relative', zIndex: 1 }}>
				<img src="/assets/img/download.jpg" alt="Thiệp mời chụp hình kỉ yếu" style={{ maxWidth: '100%', height: 'auto', display: 'block', margin: '0 auto' }} />
				<div className="invitation-title">Lệnh Triệu Tập Trai Xinh Gái Đẹp</div>
				<div className="invitation-message">
					Chào bạn thân mến!<br />
					Mình trân trọng mời bạn cùng tham gia buổi chụp hình kỉ yếu với mình để lưu giữ những khoảnh khắc đẹp, kỉ niệm đẹp nhất của tuổi học trò.
				</div>
				<div className="invitation-details">
					<b>Thời gian:</b> 9:30 - 12h sáng, Chủ nhật, 10/05/2026<br />
					<b>Địa điểm:</b> sân trường THPT Chuyên Lê Quý Đôn - 01 Vũ Văn Dũng<br />
					<b>Trang phục:</b> lên hình chất là được 😎😎😎
				</div>
				{confirmed ? (
					<div style={{ color: '#228B22', fontWeight: 'bold', fontSize: '1.1rem' }}>
						Cảm ơn bạn đã xác nhận sẽ tham gia! Hẹn gặp lại nhé!
					</div>
				) : (
					<button className="invitation-btn" onClick={() => setConfirmed(true)}>
						Xác nhận tham gia
					</button>
				)}
			</div>
		</div>
	);
}

export default App;
