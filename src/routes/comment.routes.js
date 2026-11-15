import { addcomment, 
         deleteComment, 
         editComment, 
         getVideoComments 
} from "../controller/comment.controller.js";
import { VerifyJWT } from "../middlewares/auth.middleware.js";
import { Router } from "express";

const commentRouter = Router()

commentRouter.route("/addcomment/:videoId").post(VerifyJWT,addcomment)
commentRouter.route("/edit-comment/:commentId").patch(VerifyJWT,editComment)
commentRouter.route("/delete-comment/:commentId").delete(VerifyJWT,deleteComment)
commentRouter.route("/video-comments/:videoId").get(getVideoComments)