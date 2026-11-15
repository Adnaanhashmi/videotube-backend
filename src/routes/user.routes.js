import { Router } from "express";
import { changePassword, 
         currentUser, 
         getUserProfileChannel, 
         getWatchHistory, 
         loginUser, 
         logoutUser, 
         refreshAcressToken, 
         registerUser, 
         updateAvatarImage, 
         updateCoverImage, 
         updateUserDetails
 } from "../controller/user.controller.js";
import upload from "../middlewares/multer.middleware.js"
import { VerifyJWT } from "../middlewares/auth.middleware.js";


const UserRouter = Router()

UserRouter.route("/register").post(
    upload.fields([
      {
        name: "avatar",
        maxCount: 1
      },{
        name: "coverimage",
        maxCount: 1
      }
    ]),
    registerUser)
    
    //secure routes
UserRouter.route("/login").post(loginUser)
UserRouter.route("/logout").post(VerifyJWT, logoutUser)
UserRouter.route("/refresh-Token").post(refreshAcressToken)
UserRouter.route("/change-password").patch(VerifyJWT, changePassword)
UserRouter.route("/user-details").get(VerifyJWT, currentUser)
UserRouter.route("/updateaccountdetails").patch(VerifyJWT, updateUserDetails)
UserRouter.route("/updateavatar").patch(VerifyJWT, upload.single("avatar"), updateAvatarImage)
UserRouter.route("/updatecoverimage").patch(VerifyJWT, upload.single("coverimage"), updateCoverImage)
UserRouter.route("/history").get(VerifyJWT, getWatchHistory)
UserRouter.route("/c/:username").get(VerifyJWT, getUserProfileChannel)

export default UserRouter