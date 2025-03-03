const express = require("express");
const router = express.Router({ mergeParams: true });
const commentController = require("../controllers/commentController");
const { requireLogin } = require("../controllers/auth");


router.get('/:cid', commentController.findCommentById); 
router.put('/:cid', requireLogin, commentController.updateCommentToVideo); 
router.patch('/:cid', requireLogin, commentController.updateCommentToVideo); 
router.delete('/:cid', requireLogin, commentController.removeCommentFromVideo);
router.get('/', commentController.getCommentsFromVideo);
router.post('/', requireLogin, commentController.addCommentToVideo);

module.exports = router;
