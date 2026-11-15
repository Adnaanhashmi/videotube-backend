import {asyncWrapper} from "../utils/asynchandler.js";
import Apiresponse from "../utils/apiResponse.js";
import Errorstandards from "../utils/errorsStandards.js";
import { Like } from "../models/like.model.js";
import { Video } from "../models/video.model.js"
import { Comment } from "../models/comment.model.js";
import { Tweet } from "../models/tweet.model.js";
import { isObjectIdOrHexString } from "mongoose";

const videoLikeToggle = asyncWrapper(async(req,res) => {
    const userId = req.user._id
    const {videoId} = req.params

    if (!userId) {
        throw new Errorstandards(400,"You must be loggedIn to LIke")
    }
    if (!videoId) {
        throw new Errorstandards(400,"Cant retrieve video id");
    }
    if (!isObjectIdOrHexString(videoId)) {
        throw new Errorstandards(400,"invalid video id");
    }
    const videoExistOrNot = await Video.findById(videoId)

    if (!videoExistOrNot) {
        throw new Errorstandards(404,"Video does not exist");
    }

    const removeLike = await Like.findOneAndDelete({video: videoId, likedBy: userId})

    if (removeLike) {
        return res.status(200).json(
            new Apiresponse(
                "like is removed",
                removeLike,
                200
            )
        )
    }

    const likeVideo = await Like.create({
        video: videoId,
        likedBy: userId
    })

    const videoLikedOrNot = await Like.findById(likeVideo._id)

    if (!videoLikedOrNot) {
        throw new Errorstandards(500,"Video failed to like");
    }

    res.status(200).json(
        new Apiresponse(
            "Video is liked",
            likeVideo,
            200
        )
    )
})

const commentLikeToggle = asyncWrapper(async(req,res) => {
    const userId = req.user._id
    const {commentId} = req.params

    if (!userId) {
        throw new Errorstandards(400,"You must be loggedIn to LIke")
    }
    if (!commentId) {
        throw new Errorstandards(400,"Cant retrieve comment id");
    }
    if (!isObjectIdOrHexString(commentId)) {
        throw new Errorstandards(400,"invalid comment id");   
    }
    
    const commentExistOrNot = await Comment.findById(commentId)

    if (!commentExistOrNot) {
        throw new Errorstandards(404,"Comment not found")
    }

    const removeLike = await Like.findOneAndDelete({comment: commentId, likedBy: userId})

    if (removeLike) {
        return res.status(200).json(
            new Apiresponse(
                "like is removed",
                removeLike,
                200
            )
        )
    }

    const commentLike  = await Like.create({
        comment: commentId,
        likedBy: userId
    })

    const isCommentLiked = await Like.findById(commentLike._id)

    if (!isCommentLiked) {
        throw new Errorstandards(500,"Comment failed to like");
    }

    res.status(200).json(
        new Apiresponse(
            "Comment is liked",
            commentLike,
            200
        )
    )
})

const tweetLikeToggle = asyncWrapper(async(req,res) => {
    const userId = req.user._id
    const {tweetId} = req.params

    if (!userId) {
        throw new Errorstandards(400,"You must be loggedIn to like tweet");
    }
    if (!tweetId) {
        throw new Errorstandards(400,"Can't retrieve tweet id");
    }
    if (!isObjectIdOrHexString(tweetId)) {
        throw new Errorstandards(400,"invalid tweet id"); 
    }
    const tweetExistOrNot = await Tweet.findById(tweetId)

    if (!tweetExistOrNot) {
        throw new Errorstandards(404,"Tweet does not exist");
    }

    const removeLike = await Tweet.findByIdAndDelete(tweetId)

    if (removeLike) {
        return res.status(200).json(
            new Apiresponse(
                "Like is removed",
                removeLike,
                200
            )
        )
    }

    const tweetLike = await Tweet.create({
        tweet: tweetId,
        likedBy: userId
    })

    const tweetLikedOrNot = await Tweet.findById(tweetLike._id)

    if (!tweetLikedOrNot) {
        throw new Errorstandards(500,"Tweet failed to like");
    }

    res.status(200).json(
        new Apiresponse(
            "Tweet is liked",
            tweetLike,
            200
        )
    )
})

const getLikedVideos = asyncWrapper(async(req,res) => {
    const userId = req.user
    const {page,limit} = req.query

    if (!userId) {
        throw new Errorstandards(401,"You must logged in to see liked videos");
    }
    if (!(Number(page) && Number(limit))) {
        throw new Errorstandards(400,"Page or limit is invalid");
    }

    const customlabels = {
        totalDocs: "totalLikedVideos",
        docs: "likedVideosbundle"
    }

    const options = {
        page: Number(page),
        limit: Number(limit) <= 10 ? Number(limit) : 10,
        customLabels: customlabels
    }

    const likedVideosPipeline = Like.aggregate([
        {
            $match: {
                likedBy: userId,
                video: { $ne: null }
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
                from: "videos",
                localField: "video",
                foreignField: "_id",
                as: "video",
                pipeline: [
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
                ]
            }
        }
    ])

    const likedVideos = await Like.aggregatePaginate(likedVideosPipeline,options)

    if (!likedVideos.likedVideosbundle.length) {
        throw new Errorstandards(404,"User have not liked any video");
    }

    res.status(200).json(
        new Apiresponse(
            "Liked videos sent",
            likedVideos,
            200
        )
    )
})

export {
    videoLikeToggle,
    commentLikeToggle,
    tweetLikeToggle,
    getLikedVideos
}