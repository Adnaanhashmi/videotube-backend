import { asyncWrapper } from "../utils/asynchandler.js";
import Apiresponse from "../utils/apiResponse.js";
import Errorstandards from "../utils/errorsStandards.js";
import { Comment } from "../models/comment.model.js";
import { Video } from "../models/video.model.js";
import { isObjectIdOrHexString } from "mongoose";
import { fullList } from "npm";

const addcomment = asyncWrapper(async(req,res) => {
    const userId = req.user._id
    const {videoId} = req.params
    const {content} = req.body

    if(!userId){
        throw new Errorstandards(400,"You must login to comment");
    }
    if (!videoId) {
        throw new Errorstandards(400,"cant retrieve videoId");
    }
    if (!isObjectIdOrHexString(videoId)) {
        throw new Errorstandards(400,"invalid video id");   
    }
    if (!content.trim()) {
        throw new Errorstandards(400,"content is empty");
    }

    const videoExistOrNot = await Video.findById(videoId)

    if (!videoExistOrNot) {
        throw new Errorstandards(404,"Video not found");   
    }

    const commentCreation = await Comment.create({
        content,
        video: videoId,
        owner: userId
    })

    const comment = await Comment.findById(commentCreation._id)
    .populate("owner","fullName avatar username ")
    .populate("video")

    if (!comment) {
        throw new Errorstandards(500,"failed to commment try again");
    }

    res.status(201).json(
        new Apiresponse(
            "commented successfully",
            comment,
            201
        )
    )
})

const editComment = asyncWrapper(async(req,res) => {
    const userId = req.user._id
    const {commentId} = req.params
    const {updatedContent} = req.body
    
    if (!userId) {
        throw new Errorstandards(400,"You must login to edit commnet");
    }
    if (!commentId) {
        throw new Errorstandards(400,"comment is invalid")
    }
    if (!isObjectIdOrHexString(commentId)) {
        throw new Errorstandards(400,"invalid comment id");
    }
    if (!updatedContent.trim()) {
        throw new Errorstandards(400,"content is empty");   
    }

    const oldComment = await Comment.findById(commentId)
    
    if (!oldComment) {
        throw new Errorstandards(400,"comment does not exist");
    }

    if (userId.toString() !== oldComment.owner.toString()) {
        throw new Errorstandards(400,"You must be owner to edit comment");
    }

    oldComment.content = updatedContent
    await oldComment.save({validateBeforeSave: false})

    res.status(200).json(
        new Apiresponse(
            "Content edited successfully",
            oldComment,
            200
        )
    )
})

const deleteComment = asyncWrapper(async(req,res) => {
    const userId = req.user._id
    const {commentId} = req.params

    if (!userId) {
        throw new Errorstandards(400,"You must be login to delete comment");
    }
    if(!commentId){
        throw new Errorstandards(400,"cant retrieve comment id");
    }
    if (!isObjectIdOrHexString(commentId)) {
        throw new Errorstandards(400,"invalid comment id");
    }
    const commentExistOrNot = await Comment.findById(commentId)

    if(!commentExistOrNot){
        throw new Errorstandards(404,"Comment not found");
    }

    if (userId.toString() !== commentExistOrNot?.owner.toString()) {
        throw new Errorstandards(400,"Only owner can delete this comment");
    }

    await Comment.deleteOne({_id: commentExistOrNot?._id}).catch((error) => {
        throw new Errorstandards(500,"Comment failed to delete");
    })

    res.status(201).json(
        new Apiresponse(
            "Comment is deleted successfully"
        )
    )
})

const getVideoComments = asyncWrapper(async(req,res) => {
    const {videoId} = req.params
    const {page,limit} = req.query

    if (!videoId) {
        throw new Errorstandards(400,"Can't retrieve video id")
    }
    if (!isObjectIdOrHexString(videoId)) {
        throw new Errorstandards(400,"Invalid video id")
    }
    if (!(Number(page) && Number(limit))) {
        throw new Errorstandards(400,"page or limit is invalid")
    }

    const video = await Video.findById(videoId)

    if (!video) {
        throw new Errorstandards(404,"Video doesn't exist")
    }

    const customlabel = {
        totalDocs: "totalComments",
        docs: "comments"
    }

    const options = {
        page: Number(page) || 1,
        limit: Number(limit) ? Number(limit) : 10,
        customLabels: customlabel
    }

    const commentsPipeline = Comment.aggregate([
        {
            $match: {
                video: new mongoose.Types.ObjectId(videoId)
            }
        },
        {
            $sort: {
                createdAt: -1
            }
        },
        "__PREPAGINATE__",
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "owner",
                pipeline: [
                    {
                        $project: {
                            fullName: 1,
                            username: 1,
                            avatar: 1
                        }
                    }
                ]
            }
        },
        {
            $addFields: {
                owner: {
                    $first: "$owner"
                }
            }
        }
    ])

    const comments = await Comment.aggregatePaginate(commentsPipeline,options)

    if (!comments.comments.length) {
        throw new Errorstandards(404,"No one commented on this video");
    }

    res.status(200).json(
        new Apiresponse(
            "first 10 comment sent",
            comments,
            200
        )
    )
})

export {
    addcomment,
    editComment,
    deleteComment,
    getVideoComments
}