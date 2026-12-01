const userServices = require('../services/userService');
const jwtService = require('../services/jwtService');


async function getToken(req, res) {
    const { username, password } = req.body;

    if ([username, password].includes(undefined)) {
        return res.status(400).json({ message: "Missing required information" });
    }

    const user = await userServices.findByUsername(username);

    // Passwords are bcrypt hashes now, so this is a hash comparison rather
    // than the plaintext `user.password !== password` it used to be.
    const passwordMatches = user !== null && (await userServices.verifyPassword(password, user.password));

    if (!passwordMatches) {
        // Deliberately the same response whether the username does not exist or
        // the password is wrong, so the endpoint cannot be used to enumerate
        // which usernames are registered.
        return res.status(404).json({ message: "Invalid credentials" });
    }

    const token = jwtService.sign({ username, userId: user.id, time: new Date().getTime()});

    const copied = (({password, ...user}) => user)(user);
    res.status(200).json({ token, user: copied });
}


module.exports = {
    getToken
};
