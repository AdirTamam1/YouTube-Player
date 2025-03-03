const userServices = require('../services/userService');
const jwtService = require('../services/jwtService');


async function getToken(req, res) {
    const { username, password } = req.body;

    if ([username, password].includes(undefined)) {
        return res.status(400).json({ message: "Missing required information" });
    }

    const user = await userServices.findByUsername(username);
    if (user === null || user.password !== password) {
        return res.status(404).json({ message: "Invalid credentials" });
    }

    const token = jwtService.sign({ username, userId: user.id, time: new Date().getTime()});

    const copied = (({password, ...user}) => user)(user);
    res.status(200).json({ token, user: copied });
}


module.exports = {
    getToken
};