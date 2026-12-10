import createHttpError from 'http-errors';
import { Note } from '../models/note.js';

export const getAllNotes = async (req, res) => {
  const {
    page = 1,
    perPage = 10,
    tag,
    search,
    sortBy = '_id',
    sortOrder = 'asc',
  } = req.query;

  const skip = (page -1) * perPage;
  const limit = perPage;

  // const filter = {};

  // if ( search !== undefined ) {
  //   filter.$or = [
  //     { title: { $regex: RegExp.escape(search), $options: 'i'} },
  //     {content: { $regex: RegExp.escape(search), $options: 'i'} }
  //   ];
  // }

  // if ( tag !== undefined ) {
  //   filter.tag = { $eq: tag };
  // }

  // const [notes, totalNotes] = await Promise.all([
  //   Note.find(filter)
  //   .sort({ [sortBy]: sortOrder })
  //   .skip(skip)
  //   .limit(limit),
  //   Note.countDocuments(filter),
  // ]);

  const notesQuery = Note.find({ userId: req.user._id });

  if ( search !== undefined ) {
    notesQuery.where({
      $or: [
        {title: { $regex: search, $options: "i" }},
        {content: { $regex: search, $options: "i" }},
      ],
    });
  }

  if (tag !== undefined ) {
    notesQuery.where('tag').equals(tag);
  }

  const [totalNotes, notes] = await Promise.all([
    notesQuery.clone().countDocuments(),
    notesQuery.sort({ [sortBy]: sortOrder }).skip(skip).limit(limit),
  ]);

  const totalPages = Math.ceil(totalNotes / perPage);

  res.status(200).json({
    page,
    perPage,
    totalNotes,
    totalPages,
    notes,
    sortBy,
    sortOrder,
  });
};


export const getNoteById = async (req, res) => {
  const { noteId } = req.params;
  const note = await Note.findOne({
    _id: noteId,
    userId: req.user._id,
  });

  if (!note) {
    throw createHttpError(404, 'Note not found');
  }

  res.status(200).json(note);
};

export const createNote = async (req, res) => {
  const note = await Note.create({
    ...req.body,
    userId: req.user._id,
  });

  res.status(201).json(note);
};

export const updateNote = async (req, res) => {
  const { noteId } = req.params;
  const note = await Note.findOneAndUpdate({
    _id: noteId,
    userId: req.user._id},
    req.body,
    { returnDocument: 'after',
  });

  if (!note) {
    throw createHttpError(404, 'Note not found');
  }

  res.status(200).json(note);
};

export const deleteNote = async (req, res) => {
  const { noteId } = req.params;
  const note = await Note.findOneAndDelete({
    _id: noteId,
     userId: req.user._id,
  });

  if (!note) {
    throw createHttpError(404, 'Note not found');
  }
  res.status(200).json(note);
};
