// Initialize footer year
document.addEventListener('DOMContentLoaded', () => {
	const yearSpan = document.getElementById('year');
	if (yearSpan) yearSpan.textContent = new Date().getFullYear();

	setupNewsletterForm();
	setupContactForm();
	setupSoilTestChatbot();
	setupHarvesting();
	setupB2BMarketplace();
	setupCropGrading();
	setupProfitTracker();
});

function setupNewsletterForm() {
	const form = document.getElementById('newsletter-form');
	const msg = document.getElementById('newsletter-message');
	if (!form) return;
	form.addEventListener('submit', (e) => {
		e.preventDefault();
		const input = /** @type {HTMLInputElement} */(document.getElementById('newsletter-email'));
		if (!input || !input.value) return;
		msg.textContent = 'Thanks! You\'re on the list.';
		form.reset();
	});
}

function setupContactForm() {
	const form = document.getElementById('contact-form');
	const msg = document.getElementById('contact-message');
	if (!form) return;
	form.addEventListener('submit', async (e) => {
		e.preventDefault();
		const data = new FormData(form);
		const name = String(data.get('name') || '').trim();
		const email = String(data.get('email') || '').trim();
		const message = String(data.get('message') || '').trim();
		if (!name || !email || !message) {
			msg.textContent = 'Please fill out all fields.';
			return;
		}
		msg.textContent = 'Thanks! We\'ll get back to you soon.';
		form.reset();
	});
}

function seedRecommendedCrops() {
	const target = document.getElementById('crop-list');
	if (!target) return;
	const crops = [
		{ name: 'Maize', fit: 'High', note: 'Good for current moisture and temperature.' },
		{ name: 'Groundnut', fit: 'Medium', note: 'Prefers well-drained sandy loam.' },
		{ name: 'Paddy', fit: 'Medium', note: 'Consider if irrigation is available.' }
	];
	target.innerHTML = crops.map(c => cropCard(c)).join('');
}

function cropCard(crop) {
	return `
		<article class="card">
			<div class="card-icon">🌱</div>
			<h3>${escapeHtml(crop.name)}</h3>
			<p><strong>Suitability:</strong> ${escapeHtml(crop.fit)}</p>
			<p class="muted">${escapeHtml(crop.note)}</p>
		</article>
	`;
}

function escapeHtml(value) {
	return String(value)
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#039;');
}

// Example: Hook up a weather API
// fetch('https://api.open-meteo.com/v1/forecast?...')
//   .then(r => r.json())
//   .then(data => {
//     document.getElementById('temp-value').textContent = `${Math.round(data.current.temperature)}°C`;
//   });

// Soil Testing Chatbot
function setupSoilTestChatbot() {
	const input = document.getElementById('chatbot-input');
	const sendBtn = document.getElementById('chatbot-send');
	const messages = document.getElementById('chatbot-messages');
	const restartBtn = document.getElementById('restart-chat');
	const viewRecBtn = document.getElementById('view-recommendations');
	const recPanel = document.getElementById('recommendations-panel');
	
	if (!input || !sendBtn || !messages) return;
	
	let conversationStep = 0;
	let soilData = {};
	
	const questions = [
		{ key: 'pH', question: 'What\'s your soil pH level? (6.0-8.0)', type: 'number' },
		{ key: 'nitrogen', question: 'What\'s your soil nitrogen content? (Low/Medium/High)', type: 'text' },
		{ key: 'phosphorus', question: 'What\'s your soil phosphorus content? (Low/Medium/High)', type: 'text' },
		{ key: 'potassium', question: 'What\'s your soil potassium content? (Low/Medium/High)', type: 'text' },
		{ key: 'moisture', question: 'What\'s your soil moisture level? (Dry/Moderate/Wet)', type: 'text' },
		{ key: 'drainage', question: 'How is your soil drainage? (Poor/Good/Excellent)', type: 'text' }
	];
	
	function addMessage(text, isUser = false) {
		const messageDiv = document.createElement('div');
		messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
		messageDiv.innerHTML = `<p>${escapeHtml(text)}</p>`;
		messages.appendChild(messageDiv);
		messages.scrollTop = messages.scrollHeight;
	}
	
	function processAnswer(answer) {
		const currentQuestion = questions[conversationStep];
		soilData[currentQuestion.key] = answer;
		conversationStep++;
		
		if (conversationStep < questions.length) {
			setTimeout(() => {
				addMessage(questions[conversationStep].question);
			}, 1000);
		} else {
			setTimeout(() => {
				addMessage('Thank you! Based on your soil test results, I\'m analyzing the best crops for your land...');
				showRecommendations();
			}, 1000);
		}
	}
	
	function showRecommendations() {
		const recommendations = generateCropRecommendations(soilData);
		const recContainer = document.getElementById('crop-recommendations');
		
		recContainer.innerHTML = recommendations.map(rec => `
			<div class="card">
				<div class="card-icon">🌾</div>
				<h3>${escapeHtml(rec.crop)}</h3>
				<p><strong>Suitability:</strong> ${escapeHtml(rec.suitability)}</p>
				<p class="muted">${escapeHtml(rec.reason)}</p>
			</div>
		`).join('');
		
		recPanel.style.display = 'block';
		viewRecBtn.style.display = 'inline-block';
	}
	
	function generateCropRecommendations(data) {
		const recommendations = [];
		
		// Simple recommendation logic based on soil data
		if (data.pH >= 6.0 && data.pH <= 7.5) {
			if (data.nitrogen && data.nitrogen.toLowerCase() === 'high') {
				recommendations.push({
					crop: 'Rice',
					suitability: 'Excellent',
					reason: 'High nitrogen content and optimal pH for rice cultivation'
				});
			}
			if (data.phosphorus && data.phosphorus.toLowerCase() === 'high') {
				recommendations.push({
					crop: 'Wheat',
					suitability: 'Excellent',
					reason: 'High phosphorus content ideal for wheat growth'
				});
			}
		}
		
		if (data.pH >= 6.5 && data.pH <= 7.0) {
			recommendations.push({
				crop: 'Maize',
				suitability: 'Good',
				reason: 'Optimal pH range and good for most soil types'
			});
		}
		
		if (data.moisture && data.moisture.toLowerCase() === 'moderate') {
			recommendations.push({
				crop: 'Cotton',
				suitability: 'Good',
				reason: 'Moderate moisture levels are ideal for cotton'
			});
		}
		
		if (data.drainage && data.drainage.toLowerCase() === 'excellent') {
			recommendations.push({
				crop: 'Sugarcane',
				suitability: 'Good',
				reason: 'Excellent drainage prevents waterlogging for sugarcane'
			});
		}
		
		// Default recommendations if no specific matches
		if (recommendations.length === 0) {
			recommendations.push(
				{
					crop: 'Groundnut',
					suitability: 'Good',
					reason: 'Versatile crop suitable for most soil conditions'
				},
				{
					crop: 'Millet',
					suitability: 'Good',
					reason: 'Drought-resistant and adaptable to various soil types'
				}
			);
		}
		
		return recommendations;
	}
	
	function sendMessage() {
		const message = input.value.trim();
		if (!message) return;
		
		addMessage(message, true);
		input.value = '';
		
		processAnswer(message);
	}
	
	function restartChat() {
		conversationStep = 0;
		soilData = {};
		messages.innerHTML = '<div class="message bot-message"><p>Hello! I\'m here to help you choose the best crops for your soil. Let\'s start with your soil test results. What\'s your soil pH level?</p></div>';
		recPanel.style.display = 'none';
		viewRecBtn.style.display = 'none';
	}
	
	sendBtn.addEventListener('click', sendMessage);
	input.addEventListener('keypress', (e) => {
		if (e.key === 'Enter') sendMessage();
	});
	restartBtn.addEventListener('click', restartChat);
	viewRecBtn.addEventListener('click', () => {
		recPanel.scrollIntoView({ behavior: 'smooth' });
	});
}

// Crop Grading System
function setupCropGrading() {
	const uploadArea = document.getElementById('upload-area');
	const fileInput = document.getElementById('crop-images');
	const gradingResults = document.getElementById('grading-results');
	const gradeCards = document.getElementById('grade-cards');
	
	if (!uploadArea || !fileInput || !gradingResults) return;
	
	uploadArea.addEventListener('click', () => fileInput.click());
	uploadArea.addEventListener('dragover', (e) => {
		e.preventDefault();
		uploadArea.classList.add('dragover');
	});
	uploadArea.addEventListener('dragleave', () => {
		uploadArea.classList.remove('dragover');
	});
	uploadArea.addEventListener('drop', (e) => {
		e.preventDefault();
		uploadArea.classList.remove('dragover');
		handleFiles(e.dataTransfer.files);
	});
	
	fileInput.addEventListener('change', (e) => {
		handleFiles(e.target.files);
	});
	
	function handleFiles(files) {
		Array.from(files).forEach(file => {
			if (file.type.startsWith('image/')) {
				processImage(file);
			}
		});
	}
	
	function processImage(file) {
		const reader = new FileReader();
		reader.onload = (e) => {
			const grade = generateGrade(file.name);
			displayGradeResult(e.target.result, file.name, grade);
		};
		reader.readAsDataURL(file);
	}
	
	function generateGrade(filename) {
		// Simulate AI grading based on filename and random factors
		const random = Math.random();
		if (random > 0.8) return { grade: 'A+', score: 95, feedback: 'Premium quality - excellent uniformity and no visible defects' };
		if (random > 0.6) return { grade: 'A', score: 85, feedback: 'High quality with minor variations' };
		if (random > 0.4) return { grade: 'B', score: 75, feedback: 'Standard quality with some variations present' };
		return { grade: 'C', score: 65, feedback: 'Commercial grade with significant variations' };
	}
	
	function displayGradeResult(imageSrc, filename, grade) {
		const gradeCard = document.createElement('div');
		gradeCard.className = 'grade-card';
		gradeCard.innerHTML = `
			<img src="${imageSrc}" alt="${filename}" class="grade-image">
			<div class="grade-badge grade-${grade.grade.toLowerCase().replace('+', 'a')}">${grade.grade}</div>
			<h4>${escapeHtml(filename)}</h4>
			<p><strong>Score:</strong> ${grade.score}/100</p>
			<p class="muted">${escapeHtml(grade.feedback)}</p>
		`;
		
		gradeCards.appendChild(gradeCard);
		gradingResults.style.display = 'block';
	}
}

// Profit Calculator - Production Cost vs Selling Revenue
function setupProfitTracker() {
	const profitForm = document.getElementById('profit-calculator-form');
	const apmcCards = document.getElementById('apmc-cards');
	
	let userData = {
		crop: '',
		yield: 0,
		seeds: 0,
		chemicals: 0,
		other: 0,
		distance: 0,
		vehicle: '',
		rate: 0
	};
	
	let apmcData = [];
	let selectedApmc = null;
	
	if (!profitForm || !apmcCards) return;
	
	// Main profit calculator form handler
	profitForm.addEventListener('submit', (e) => {
		e.preventDefault();
		const formData = new FormData(profitForm);
		
		// Get user input
		userData = {
			crop: formData.get('crop'),
			yield: parseFloat(formData.get('yield')) || 0,
			seeds: parseFloat(formData.get('seeds')) || 0,
			chemicals: parseFloat(formData.get('chemicals')) || 0,
			other: parseFloat(formData.get('other')) || 0,
			distance: parseFloat(formData.get('distance')) || 0,
			vehicle: formData.get('vehicle'),
			rate: parseFloat(formData.get('rate')) || 0
		};
		
		// Auto-fill rate based on vehicle type
		if (userData.vehicle && userData.vehicle !== 'custom') {
			const vehicleRates = {
				'truck': 15,
				'tractor': 8,
				'mini-truck': 12
			};
			userData.rate = vehicleRates[userData.vehicle] || userData.rate;
		}
		
		// Calculate and display APMC profits
		calculateApmcProfits();
		updateProfitSummary();
	});
	
	// Vehicle type change handler
	document.getElementById('vehicle-type')?.addEventListener('change', (e) => {
		const vehicle = e.target.value;
		const rateInput = document.getElementById('transport-rate');
		const customRateRow = document.getElementById('custom-rate-row');
		
		if (vehicle === 'custom') {
			customRateRow.style.display = 'block';
			rateInput.required = true;
		} else {
			customRateRow.style.display = 'none';
			rateInput.required = false;
			
			const vehicleRates = {
				'truck': 15,
				'tractor': 8,
				'mini-truck': 12
			};
			rateInput.value = vehicleRates[vehicle] || '';
		}
	});
	
	function calculateApmcProfits() {
		// Simulate APMC price fetching with realistic data
		const cropPrices = {
			rice: { basePrice: 25, variation: 5 },
			wheat: { basePrice: 22, variation: 4 },
			maize: { basePrice: 18, variation: 3 },
			cotton: { basePrice: 65, variation: 8 },
			sugarcane: { basePrice: 3.2, variation: 0.5 },
			other: { basePrice: 20, variation: 4 }
		};
		
		const baseData = cropPrices[userData.crop] || cropPrices.other;
		const apmcYards = [
			{ name: 'Mumbai APMC', location: 'Mumbai, Maharashtra', distance: 150 },
			{ name: 'Delhi APMC', location: 'Delhi', distance: 200 },
			{ name: 'Bangalore APMC', location: 'Bangalore, Karnataka', distance: 100 },
			{ name: 'Chennai APMC', location: 'Chennai, Tamil Nadu', distance: 80 },
			{ name: 'Kolkata APMC', location: 'Kolkata, West Bengal', distance: 120 },
			{ name: 'Pune APMC', location: 'Pune, Maharashtra', distance: 50 }
		];
		
		apmcData = apmcYards.map(yard => {
			const priceVariation = (Math.random() - 0.5) * baseData.variation;
			const price = Math.max(0, baseData.basePrice + priceVariation);
			const revenue = price * userData.yield;
			
			// Calculate transportation cost for this specific APMC
			const transportCost = yard.distance * userData.rate;
			const productionCost = userData.seeds + userData.chemicals + userData.other;
			const totalCost = productionCost + transportCost;
			
			const profit = revenue - totalCost;
			
			return {
				...yard,
				price: price.toFixed(2),
				revenue: revenue.toFixed(2),
				transportCost: transportCost.toFixed(2),
				totalCost: totalCost.toFixed(2),
				profit: profit.toFixed(2),
				isProfit: profit >= 0
			};
		});
		
		// Sort by profit (highest first)
		apmcData.sort((a, b) => parseFloat(b.profit) - parseFloat(a.profit));
		
		displayApmcCards();
	}
	
	function displayApmcCards() {
		if (apmcData.length === 0) {
			apmcCards.innerHTML = '<p class="no-data">Enter your farming details to see APMC profit analysis</p>';
			return;
		}
		
		apmcCards.innerHTML = apmcData.map((yard, index) => `
			<div class="apmc-card ${index === 0 ? 'selected' : ''}" data-index="${index}">
				<h4>${escapeHtml(yard.name)}</h4>
				<div class="apmc-details">
					<p><strong>Location:</strong> ${escapeHtml(yard.location)}</p>
					<p><strong>Distance:</strong> ${yard.distance} km</p>
					<p><strong>Price:</strong> ₹${yard.price}/kg</p>
					<p><strong>Revenue:</strong> ₹${yard.revenue}</p>
					<p><strong>Transport Cost:</strong> ₹${yard.transportCost}</p>
					<p><strong>Total Cost:</strong> ₹${yard.totalCost}</p>
				</div>
				<div class="apmc-profit ${yard.isProfit ? 'positive' : 'negative'}">
					₹${yard.profit}
					<small>${yard.isProfit ? 'Profit' : 'Loss'}</small>
				</div>
			</div>
		`).join('');
		
		// Add click handlers
		apmcCards.querySelectorAll('.apmc-card').forEach(card => {
			card.addEventListener('click', () => {
				// Remove previous selection
				apmcCards.querySelectorAll('.apmc-card').forEach(c => c.classList.remove('selected'));
				// Add selection to clicked card
				card.classList.add('selected');
				
				const index = parseInt(card.dataset.index);
				selectedApmc = apmcData[index];
				updateProfitSummary();
			});
		});
		
		// Select the first (best) option by default
		if (apmcData.length > 0) {
			selectedApmc = apmcData[0];
			updateProfitSummary();
		}
	}
	
	function getProductionCost() {
		return userData.seeds + userData.chemicals + userData.other;
	}
	
	function getTotalInvestment() {
		const productionCost = getProductionCost();
		const transportCost = userData.distance * userData.rate;
		return productionCost + transportCost;
	}
	
	function updateCostBreakdown() {
		document.getElementById('seeds-breakdown').textContent = `₹${userData.seeds.toFixed(2)}`;
		document.getElementById('chemicals-breakdown').textContent = `₹${userData.chemicals.toFixed(2)}`;
		document.getElementById('other-breakdown').textContent = `₹${userData.other.toFixed(2)}`;
		
		const productionTotal = getProductionCost();
		document.getElementById('production-subtotal').textContent = `₹${productionTotal.toFixed(2)}`;
		
		const transportCost = userData.distance * userData.rate;
		document.getElementById('transportation-breakdown').textContent = `₹${transportCost.toFixed(2)}`;
		
		const grandTotal = getTotalInvestment();
		document.getElementById('grand-total').textContent = `₹${grandTotal.toFixed(2)}`;
	}
	
	function updateTransportationBreakdown() {
		document.getElementById('distance-display').textContent = `${transportationCosts.distance} km`;
		document.getElementById('rate-display').textContent = `₹${transportationCosts.rate.toFixed(2)}`;
		document.getElementById('vehicle-display').textContent = transportationCosts.vehicle || '-';
		document.getElementById('weight-display').textContent = `${transportationCosts.weight} kg`;
		document.getElementById('transport-total').textContent = `₹${transportationCosts.total.toFixed(2)}`;
	}
	
	function updateProfitSummary() {
		const productionCost = getProductionCost();
		const totalInvestment = getTotalInvestment();
		let bestRevenue = 0;
		
		if (selectedApmc) {
			bestRevenue = parseFloat(selectedApmc.revenue);
		} else if (apmcData.length > 0) {
			bestRevenue = parseFloat(apmcData[0].revenue);
		}
		
		const netProfit = bestRevenue - totalInvestment;
		const profitMargin = totalInvestment > 0 ? (netProfit / totalInvestment) * 100 : 0;
		
		// Update summary cards
		document.getElementById('production-cost').textContent = `₹${productionCost.toFixed(2)}`;
		const transportCost = userData.distance * userData.rate;
		document.getElementById('transportation-cost-display').textContent = `₹${transportCost.toFixed(2)}`;
		document.getElementById('total-investment').textContent = `₹${totalInvestment.toFixed(2)}`;
		document.getElementById('best-selling-revenue').textContent = `₹${bestRevenue.toFixed(2)}`;
		document.getElementById('net-profit').textContent = `₹${netProfit.toFixed(2)}`;
		document.getElementById('profit-margin').textContent = `${profitMargin.toFixed(1)}%`;
		
		// Update final summary
		document.getElementById('final-production').textContent = `₹${productionCost.toFixed(2)}`;
		document.getElementById('final-transport').textContent = `₹${transportationCosts.total.toFixed(2)}`;
		document.getElementById('final-total').textContent = `₹${totalInvestment.toFixed(2)}`;
		
		// Update profit color
		const netProfitEl = document.getElementById('net-profit');
		netProfitEl.className = `amount ${netProfit >= 0 ? 'profit' : 'loss'}`;
	}
	
	// Initialize
	updateCostBreakdown();
	updateProfitSummary();
}


// Harvesting & Strategy Selection
function setupHarvesting() {
	window.showB2BOption = function() {
		document.getElementById('b2b-market').scrollIntoView({ behavior: 'smooth' });
	};
	
	window.showAPMCOption = function() {
		document.getElementById('crop-grading').scrollIntoView({ behavior: 'smooth' });
	};
}

// B2B Marketplace
function setupB2BMarketplace() {
	const demandCards = document.getElementById('demand-cards');
	const refreshBtn = document.getElementById('refresh-demand');
	const listingForm = document.getElementById('b2b-listing-form');
	const listingsContainer = document.getElementById('b2b-listings');
	
	let listings = [];
	
	// Generate demand data with specific company details
	function generateDemandData() {
		const companyDemands = [
			{ 
				company: 'KFC India', 
				product: 'Fresh Potatoes', 
				quantity: '45,000 kg', 
				price: '₹22/kg', 
				deadline: 'Next 15 days',
				quality: 'Premium Grade A+',
				trend: 'up',
				contact: 'procurement@kfc.in'
			},
			{ 
				company: 'McDonald\'s', 
				product: 'Organic Tomatoes', 
				quantity: '25,000 kg', 
				price: '₹45/kg', 
				deadline: 'Next 10 days',
				quality: 'Organic Certified',
				trend: 'up',
				contact: 'supply@mcdonalds.in'
			},
			{ 
				company: 'Domino\'s Pizza', 
				product: 'Fresh Onions', 
				quantity: '30,000 kg', 
				price: '₹28/kg', 
				deadline: 'Next 20 days',
				quality: 'Grade A',
				trend: 'down',
				contact: 'vendor@dominos.in'
			},
			{ 
				company: 'Subway', 
				product: 'Organic Wheat', 
				quantity: '15,000 kg', 
				price: '₹35/kg', 
				deadline: 'Next 12 days',
				quality: 'Organic Certified',
				trend: 'up',
				contact: 'procurement@subway.in'
			},
			{ 
				company: 'Pizza Hut', 
				product: 'Fresh Maize', 
				quantity: '20,000 kg', 
				price: '₹30/kg', 
				deadline: 'Next 18 days',
				quality: 'Grade A',
				trend: 'down',
				contact: 'supply@pizzahut.in'
			},
			{ 
				company: 'Burger King', 
				product: 'Premium Rice', 
				quantity: '35,000 kg', 
				price: '₹65/kg', 
				deadline: 'Next 25 days',
				quality: 'Premium Grade A+',
				trend: 'up',
				contact: 'vendor@burgerking.in'
			}
		];
		
		demandCards.innerHTML = companyDemands.map(demand => `
			<div class="demand-card">
				<div class="demand-info">
					<h4>${escapeHtml(demand.company)}</h4>
					<p><strong>Product:</strong> ${escapeHtml(demand.product)}</p>
					<p><strong>Quantity:</strong> ${escapeHtml(demand.quantity)}</p>
					<p><strong>Quality Required:</strong> ${escapeHtml(demand.quality)}</p>
					<p><strong>Deadline:</strong> ${escapeHtml(demand.deadline)}</p>
					<p><strong>Contact:</strong> ${escapeHtml(demand.contact)}</p>
				</div>
				<div class="demand-price">
					₹${demand.price}
					<span class="demand-trend ${demand.trend}">
						${demand.trend === 'up' ? '↗' : '↘'}
					</span>
				</div>
			</div>
		`).join('');
	}
	
	// Refresh demand data
	refreshBtn?.addEventListener('click', generateDemandData);
	
	// Listing form
	listingForm?.addEventListener('submit', (e) => {
		e.preventDefault();
		const formData = new FormData(listingForm);
		
		const listing = {
			id: Date.now(),
			crop: formData.get('crop'),
			quantity: formData.get('quantity'),
			price: formData.get('price'),
			quality: formData.get('quality'),
			organic: formData.get('organic'),
			status: 'Active'
		};
		
		listings.push(listing);
		updateListings();
		listingForm.reset();
		alert('Your produce has been listed for B2B sale!');
	});
	
	function updateListings() {
		if (listings.length === 0) {
			listingsContainer.innerHTML = '<p class="no-listings">No active listings yet</p>';
			return;
		}
		
		listingsContainer.innerHTML = listings.map(listing => `
			<div class="listing-item">
				<div class="listing-info">
					<h4>${escapeHtml(listing.crop)} - ${escapeHtml(listing.quality)}</h4>
					<div class="listing-details">
						${escapeHtml(listing.quantity)}kg • ${escapeHtml(listing.organic)} • ${escapeHtml(listing.status)}
					</div>
				</div>
				<div class="listing-price">₹${listing.price}/kg</div>
			</div>
		`).join('');
	}
	
	// Initialize
	generateDemandData();
	updateListings();
}

// Enhanced Crop Grading with Certificates
function setupCropGrading() {
	const uploadArea = document.getElementById('upload-area');
	const fileInput = document.getElementById('crop-images');
	const gradingResults = document.getElementById('grading-results');
	const gradeCards = document.getElementById('grade-cards');
	const qualityCertBtn = document.getElementById('download-quality-cert');
	const organicCertBtn = document.getElementById('download-organic-cert');
	const ecoCertBtn = document.getElementById('download-eco-cert');
	
	if (!uploadArea || !fileInput || !gradingResults) return;
	
	uploadArea.addEventListener('click', () => fileInput.click());
	uploadArea.addEventListener('dragover', (e) => {
		e.preventDefault();
		uploadArea.classList.add('dragover');
	});
	uploadArea.addEventListener('dragleave', () => {
		uploadArea.classList.remove('dragover');
	});
	uploadArea.addEventListener('drop', (e) => {
		e.preventDefault();
		uploadArea.classList.remove('dragover');
		handleFiles(e.dataTransfer.files);
	});
	
	fileInput.addEventListener('change', (e) => {
		handleFiles(e.target.files);
	});
	
	function handleFiles(files) {
		Array.from(files).forEach(file => {
			if (file.type.startsWith('image/')) {
				processImage(file);
			}
		});
	}
	
	function processImage(file) {
		const reader = new FileReader();
		reader.onload = (e) => {
			const grade = generateGrade(file.name);
			displayGradeResult(e.target.result, file.name, grade);
		};
		reader.readAsDataURL(file);
	}
	
	function generateGrade(filename) {
		// Enhanced grading with more realistic data
		const random = Math.random();
		let grade, score, feedback, organic, eco;
		
		if (random > 0.8) {
			grade = 'A+';
			score = 95;
			feedback = 'Premium quality - excellent uniformity and no visible defects';
			organic = Math.random() > 0.3;
			eco = Math.random() > 0.4;
		} else if (random > 0.6) {
			grade = 'A';
			score = 85;
			feedback = 'High quality with minor variations';
			organic = Math.random() > 0.5;
			eco = Math.random() > 0.6;
		} else if (random > 0.4) {
			grade = 'B';
			score = 75;
			feedback = 'Standard quality with some variations present';
			organic = Math.random() > 0.7;
			eco = Math.random() > 0.8;
		} else {
			grade = 'C';
			score = 65;
			feedback = 'Commercial grade with significant variations';
			organic = false;
			eco = false;
		}
		
		return { grade, score, feedback, organic, eco };
	}
	
	function displayGradeResult(imageSrc, filename, grade) {
		const gradeCard = document.createElement('div');
		gradeCard.className = 'grade-card';
		gradeCard.innerHTML = `
			<img src="${imageSrc}" alt="${filename}" class="grade-image">
			<div class="grade-badge grade-${grade.grade.toLowerCase().replace('+', 'a')}">${grade.grade}</div>
			<h4>${escapeHtml(filename)}</h4>
			<p><strong>Score:</strong> ${grade.score}/100</p>
			<p class="muted">${escapeHtml(grade.feedback)}</p>
			${grade.organic ? '<p class="organic-badge">🌱 Organic Certified</p>' : ''}
			${grade.eco ? '<p class="eco-badge">♻️ Eco-Friendly</p>' : ''}
		`;
		
		gradeCards.appendChild(gradeCard);
		gradingResults.style.display = 'block';
	}
	
	// Certificate downloads
	qualityCertBtn?.addEventListener('click', () => {
		downloadCertificate('Quality Certificate', 'quality-cert.pdf');
	});
	
	organicCertBtn?.addEventListener('click', () => {
		downloadCertificate('Organic Certificate', 'organic-cert.pdf');
	});
	
	ecoCertBtn?.addEventListener('click', () => {
		downloadCertificate('Eco-Farming Certificate', 'eco-cert.pdf');
	});
	
	function downloadCertificate(certName, filename) {
		// Simulate certificate download
		alert(`Downloading ${certName}...\n\nThis would generate a PDF certificate with:\n- Crop quality grade\n- Testing date\n- Farmer details\n- Certification authority\n- QR code for verification`);
		
		// In a real implementation, this would generate and download a PDF
		const link = document.createElement('a');
		link.href = '#'; // Would be actual PDF URL
		link.download = filename;
		link.click();
	}
}

// Update soil test to populate crop selection
function showRecommendations() {
	const recommendations = generateCropRecommendations(soilData);
	const recContainer = document.getElementById('crop-recommendations');
	
	recContainer.innerHTML = recommendations.map(rec => `
		<div class="card">
			<div class="card-icon">🌾</div>
			<h3>${escapeHtml(rec.crop)}</h3>
			<p><strong>Suitability:</strong> ${escapeHtml(rec.suitability)}</p>
			<p class="muted">${escapeHtml(rec.reason)}</p>
		</div>
	`).join('');
	
	recPanel.style.display = 'block';
	viewRecBtn.style.display = 'inline-block';
}

