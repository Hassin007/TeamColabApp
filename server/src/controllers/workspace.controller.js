import crypto from 'crypto';
import asyncHandler from 'express-async-handler';
import { Workspace } from '../models/workspace.model.js';
import { Channel } from '../models/channel.model.js';
import { Membership } from '../models/membership.model.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { logger } from '../utils/logger.js';


const createWorkspace = asyncHandler(async (req, res) => {
  const { name, description = '' } = req.body;
  logger.info({ userId: req.user._id, name }, 'Workspace creation requested');

  if (!name?.trim()) {
    logger.warn('Workspace creation failed: missing name');
    throw new ApiError(400, 'Workspace name is required');
  }

  const inviteCode = crypto.randomBytes(3).toString('hex'); // 6-char
  const workspace = await Workspace.create({
    name: name.trim(),
    description: description.trim(),
    owner: req.user._id,
    inviteCode,
  });
  logger.info({ workspaceId: workspace._id }, 'Workspace document created');

  // create default channels
  await Channel.insertMany([
    { workspace: workspace._id, type: 'CHAT',  name: 'General Chat' },
    { workspace: workspace._id, type: 'FILES', name: 'Files' },
  ]);
  logger.info({ workspaceId: workspace._id }, 'Default channels created');

  // add owner membership
  await Membership.create({
    user: req.user._id,
    workspace: workspace._id,
    role: 'owner',
  });
  logger.info({ workspaceId: workspace._id, userId: req.user._id }, 'Owner membership added');

  return res
    .status(201)
    .json(new ApiResponse(201, workspace, 'Workspace created successfully'));
});


const getMyWorkspaces = asyncHandler(async (req, res) => {
  logger.info({ userId: req.user._id }, 'Fetching user workspaces');

  const memberships = await Membership.find({ user: req.user._id })
    .populate('workspace', 'name description avatar updatedAt createdAt')
    .lean();

  const list = memberships.map((m) => ({ ...m.workspace, role: m.role }));
  logger.info({ userId: req.user._id, count: list.length }, 'Workspaces fetched');

  return res
    .status(200)
    .json(new ApiResponse(200, list, 'User workspaces retrieved successfully'));
});


const getWorkspace = asyncHandler(async (req, res) => {
  const { id } = req.params;
  logger.info({ workspaceId: id, userId: req.user._id }, 'Fetch single workspace requested');

  const workspace = await Workspace.findById(id).lean();
  if (!workspace) {
    logger.warn({ workspaceId: id }, 'Workspace not found');
    throw new ApiError(404, 'Workspace not found');
  }

  const member = await Membership.findOne({ user: req.user._id, workspace: id });
  if (!member) {
    logger.warn({ workspaceId: id, userId: req.user._id }, 'Access denied');
    throw new ApiError(403, 'You are not a member of this workspace');
  }

  const channels = await Channel.find({ workspace: id }).lean();
  logger.info({ workspaceId: id }, 'Workspace and channels fetched');

  return res
    .status(200)
    .json(new ApiResponse(200, { ...workspace, channels, myRole: member.role }, 'Workspace details retrieved'));
});


const updateWorkspace = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description, avatar } = req.body;
  logger.info({ workspaceId: id, userId: req.user._id }, 'Workspace update requested');

  const workspace = await Workspace.findById(id);
  if (!workspace) {
    logger.warn({ workspaceId: id }, 'Workspace not found');
    throw new ApiError(404, 'Workspace not found');
  }

  const member = await Membership.findOne({ user: req.user._id, workspace: id });
  if (!member || !['owner', 'admin'].includes(member.role)) {
    logger.warn({ workspaceId: id, userId: req.user._id }, 'Update denied');
    throw new ApiError(403, 'Only owner or admin can update workspace');
  }

  if (name !== undefined) workspace.name = name.trim();
  if (description !== undefined) workspace.description = description.trim();
  if (avatar !== undefined) workspace.avatar = avatar.trim();

  await workspace.save();
  logger.info({ workspaceId: id }, 'Workspace updated');

  return res
    .status(200)
    .json(new ApiResponse(200, workspace, 'Workspace updated successfully'));
});


const deleteWorkspace = asyncHandler(async (req, res) => {
  const { id } = req.params;
  logger.info({ workspaceId: id, userId: req.user._id }, 'Workspace deletion requested');

  const workspace = await Workspace.findById(id);
  if (!workspace) {
    logger.warn({ workspaceId: id }, 'Workspace not found');
    throw new ApiError(404, 'Workspace not found');
  }

  if (workspace.owner.toString() !== req.user._id.toString()) {
    logger.warn({ workspaceId: id, userId: req.user._id }, 'Deletion denied');
    throw new ApiError(403, 'Only owner can delete workspace');
  }

  await workspace.deleteOne();
  logger.info({ workspaceId: id }, 'Workspace deleted');

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Workspace deleted successfully'));
});


const joinWorkspace = asyncHandler(async (req, res) => {
  const { inviteCode } = req.body;
  logger.info({ inviteCode, userId: req.user._id }, 'Join workspace requested');

  if (!inviteCode?.trim()) {
    logger.warn('Join failed: missing invite code');
    throw new ApiError(400, 'Invite code is required');
  }

  const workspace = await Workspace.findOne({ inviteCode: inviteCode.toLowerCase() });
  if (!workspace) {
    logger.warn({ inviteCode }, 'Invalid invite code');
    throw new ApiError(404, 'Invalid invite code');
  }

  if (workspace.memberCount >= workspace.maxMembers) {
    logger.warn({ workspaceId: workspace._id }, 'Workspace full');
    throw new ApiError(409, 'Workspace is full (20 members max)');
  }

  const exists = await Membership.findOne({ user: req.user._id, workspace: workspace._id });
  if (exists) {
    logger.warn({ workspaceId: workspace._id, userId: req.user._id }, 'Already member');
    throw new ApiError(409, 'You are already a member');
  }

  await Membership.create({
    user: req.user._id,
    workspace: workspace._id,
    role: 'member',
  });

  workspace.memberCount += 1;
  await workspace.save();
  logger.info({ workspaceId: workspace._id, userId: req.user._id }, 'User joined workspace');

  return res
    .status(200)
    .json(new ApiResponse(200, workspace, 'Joined workspace successfully'));
});

export {
  createWorkspace,
  getMyWorkspaces,
  getWorkspace,
  updateWorkspace,
  deleteWorkspace,
  joinWorkspace,
};