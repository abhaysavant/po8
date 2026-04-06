
let jwt = require('jsonwebtoken');

function Auth(...roles) {


    return (req, res, next) => {

        try {
            let token = req.cookies?.accessToken;

            if (!token) return res.json({ success: false, message: "token not provided" });

            let decoded = jwt.verify(token, process.env.ACCESS_TOKEN);

            if (roles.includes(decoded.role)) {
                req.id = decoded.id;
                req.role = decoded.role;
                next();
            } else {
                res.json({ success: false, message: "Unauthorized User" });
            }
        } catch (error) {


            try {

                if (error.message === "jwt expired") {
                    let refresh = req.cookies?.refreshToken;

                    if (!refresh) return res.json({ success: false, message: "Refresh token not provided" });

                    let decoded = jwt.verify(refresh, process.env.REFRESH_TOKEN);

                    let newAccessToken = jwt.sign({ id: decoded.id, role: decoded.role }, process.env.ACCESS_TOKEN, { expiresIn: "15m" })

                    res.cookie("accessToken", newAccessToken, {
                        httpOnly: true,
                        secure: false,
                        maxAge: 15 * 60 * 1000
                    });

                    req.id = decoded.id;
                    req.role = decoded.role;
                    next();
                }
            } catch (error) {
                res.json({success:false, message:"Refresh token is invalid or expired"});
            }

        }

    }
}

module.exports = { Auth };