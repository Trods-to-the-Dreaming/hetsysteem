// Home
export function showHome(req, res) {
	return res.redirect('/about');
}

// About
export function showAbout(req, res) {
	return res.render('system/about');
}

// Game mechanics
export function showGameMechanics(req, res) {
	return res.render('system/game-mechanics');
}