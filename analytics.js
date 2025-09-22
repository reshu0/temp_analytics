// Event Analytics Script
const dataset = [
  {"ts":"2025-09-01T10:00:00Z","userId":"u1","action":"impression","meta":{"page":"home"}},
  {"ts":"2025-09-01T10:00:02Z","userId":"u1","action":"click","meta":{"target":"hero-cta"}},
  {"ts":"2025-09-01T10:01:12Z","userId":"u2","action":"impression","meta":{"page":"home"}},
  {"ts":"2025-09-01T10:01:14Z","userId":"u2","action":"scroll","meta":{"depth":"50%"}},
  {"ts":"2025-09-01T10:02:41Z","userId":"u3","action":"impression","meta":{"page":"home"}}
  // Add more events here as needed
];

function analyzeEvents(events) {
  // Overall Summary
  const totalEvents = events.length;
  const uniqueUsers = [...new Set(events.map(e => e.userId))].length;
  const timeRange = {
    start: new Date(Math.min(...events.map(e => new Date(e.ts)))),
    end: new Date(Math.max(...events.map(e => new Date(e.ts))))
  };

  // User-level Activity
  const userActivity = {};
  events.forEach(event => {
    if (!userActivity[event.userId]) {
      userActivity[event.userId] = { events: 0, actions: {}, pages: new Set(), targets: new Set() };
    }
    userActivity[event.userId].events++;
    userActivity[event.userId].actions[event.action] = (userActivity[event.userId].actions[event.action] || 0) + 1;

    if (event.meta?.page) userActivity[event.userId].pages.add(event.meta.page);
    if (event.meta?.target) userActivity[event.userId].targets.add(event.meta.target);
  });

  // Event Type Distribution
  const eventTypes = {};
  events.forEach(event => {
    eventTypes[event.action] = (eventTypes[event.action] || 0) + 1;
  });

  // Page-level Interactions
  const pageInteractions = {};
  const targetInteractions = {};
  const scrollBehavior = [];

  events.forEach(event => {
    if (event.meta?.page) {
      if (!pageInteractions[event.meta.page]) {
        pageInteractions[event.meta.page] = { impressions: 0, clicks: 0, scrolls: 0 };
      }
      pageInteractions[event.meta.page][event.action + 's']++;
    }

    if (event.meta?.target) {
      targetInteractions[event.meta.target] = (targetInteractions[event.meta.target] || 0) + 1;
    }

    if (event.action === 'scroll' && event.meta?.depth) {
      scrollBehavior.push({
        userId: event.userId,
        depth: event.meta.depth,
        timestamp: event.ts
      });
    }
  });

  // Engagement Depth Calculation
  const engagementMetrics = Object.entries(userActivity).map(([userId, data]) => ({
    userId,
    totalEvents: data.events,
    uniquePages: data.pages.size,
    uniqueTargets: data.targets.size,
    engagementScore: data.events + (data.pages.size * 2) + (data.targets.size * 3)
  }));

  return {
    overallSummary: {
      totalEvents,
      uniqueUsers,
      timeRange: `${timeRange.start.toISOString()} to ${timeRange.end.toISOString()}`,
      durationHours: ((timeRange.end - timeRange.start) / (1000 * 60 * 60)).toFixed(2)
    },
    userActivity,
    eventTypes,
    pageInteractions,
    targetInteractions,
    scrollBehavior,
    engagementMetrics
  };
}

// Run analysis
const analysis = analyzeEvents(dataset);

// Generate Insights
console.log('=== EVENT ANALYTICS REPORT ===\n');

// Overall Summary
console.log('📊 OVERALL SUMMARY:');
console.log(`Total Events: ${analysis.overallSummary.totalEvents}`);
console.log(`Unique Users: ${analysis.overallSummary.uniqueUsers}`);
console.log(`Time Range: ${analysis.overallSummary.timeRange}`);
console.log(`Duration: ${analysis.overallSummary.durationHours} hours\n`);

// User-level Insights
console.log('👥 USER-LEVEL ACTIVITY:');
Object.entries(analysis.userActivity).forEach(([userId, data]) => {
  console.log(`User ${userId}: ${data.events} events, ${data.pages.size} pages, ${data.targets.size} targets`);
  console.log(`  Actions: ${JSON.stringify(data.actions)}`);
});
console.log('');

// Event Type Distribution
console.log('📈 EVENT TYPE DISTRIBUTION:');
Object.entries(analysis.eventTypes).forEach(([action, count]) => {
  console.log(`${action}: ${count} (${((count / analysis.overallSummary.totalEvents) * 100).toFixed(1)}%)`);
});
console.log('');

// Page-level Insights
console.log('🌐 PAGE-LEVEL INTERACTIONS:');
Object.entries(analysis.pageInteractions).forEach(([page, stats]) => {
  console.log(`${page}: ${JSON.stringify(stats)}`);
});
console.log('');

// Target-level Insights
console.log('🎯 TARGET-LEVEL INTERACTIONS:');
Object.entries(analysis.targetInteractions).forEach(([target, count]) => {
  console.log(`${target}: ${count} interactions`);
});
console.log('');

// Scroll Behavior
console.log('📜 SCROLL BEHAVIOR:');
analysis.scrollBehavior.forEach(behavior => {
  console.log(`User ${behavior.userId}: scrolled to ${behavior.depth} at ${behavior.timestamp}`);
});
console.log('');

// Key Takeaways
console.log('💡 KEY TAKEAWAYS:');
console.log(`• Average events per user: ${(analysis.overallSummary.totalEvents / analysis.overallSummary.uniqueUsers).toFixed(1)}`);
console.log(`• Most common action: ${Object.entries(analysis.eventTypes).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'}`);
console.log(`• Most engaged user: ${analysis.engagementMetrics.sort((a, b) => b.engagementScore - a.engagementScore)[0]?.userId || 'N/A'}`);

// Actionable Recommendations
console.log('\n🚀 ACTIONABLE RECOMMENDATIONS:');
console.log('• Focus on increasing user engagement depth');
console.log('• Optimize high-performing pages and CTAs');
console.log('• Analyze scroll patterns to improve content placement');
console.log('• Monitor user journey across different pages');