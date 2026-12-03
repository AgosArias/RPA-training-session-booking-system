require('dotenv').config();

var session = require('express-session');
var FileStore = require('session-file-store')(session);
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var authRouter = require('./routes/authRouter');

var indexRouter = require('./routes/index');

var trainingSessionRouter = require('./routes/trainingSessionRouter');

var app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  name: 'rpa-training.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: new FileStore()
}));
app.use('/', authRouter);
app.use('/', indexRouter);

app.use('/trainingSession', trainingSessionRouter);

app.use(function(req, res, next) {
	next(createError(404));
});

app.use(function(err, req, res, next) {
	console.error(err);
	var status = err.status || 500;
	var title;
	var message;

	if(status == 404)
	{
		title = 'Page not found';
		message= 'We could not find the page';
	}
	else{
		title = 'Something went wrong';
		message= 'We could not complete your request. Please try again later.';
	}
	res.status(status).render('pages/error',{
		status : status,
		title: title,
		message: message
	})
});

module.exports = app;
