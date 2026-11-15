import jwt from "jsonwebtoken";
import { asyncWrapper } from "../utils/asynchandler.js";
import Errorstandards from "../utils/errorsStandards.js";
import User from "../models/user.model.js"

const guestUser = asyncWrapper(async(req,_,next) => {
    try {
        const token = req.cookies?.AccessToken || req.header("Authorization")?.replace("Bearer ", "")

        if (!token) {
            return next()
        }

        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)

        if (!decodedToken) {
            throw new Errorstandards(400,"token is invalid");
        }

        const user = await User.findById(decodedToken._id).select("-password -refreshToken")

        if (!user) {
            throw new Errorstandards(404,"invalid access token; user not found");
        }

        req.user = user
        next()

    } catch (error) {
        throw new Errorstandards(401,"token is invalid");
        
    }
})

export default guestUser