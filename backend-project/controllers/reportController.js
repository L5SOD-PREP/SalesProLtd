const pool = require('../config/db');
const { dailyReport, weeklyReport, monthlyReport } = require('../queries/reportQueries');

const getDailyReport = async (req, res) => {
  try {
    const [report] = await pool.query(dailyReport);

    return res.status(200).json({
      success: true,
      message: 'Daily report generated successfully',
      data: report[0]
    });
  } catch (error) {
    console.error('Daily report error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getWeeklyReport = async (req, res) => {
  try {
    const [report] = await pool.query(weeklyReport);

    return res.status(200).json({
      success: true,
      message: 'Weekly report generated successfully',
      data: report[0]
    });
  } catch (error) {
    console.error('Weekly report error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getMonthlyReport = async (req, res) => {
  try {
    const [report] = await pool.query(monthlyReport);

    return res.status(200).json({
      success: true,
      message: 'Monthly report generated successfully',
      data: report[0]
    });
  } catch (error) {
    console.error('Monthly report error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = { getDailyReport, getWeeklyReport, getMonthlyReport };
