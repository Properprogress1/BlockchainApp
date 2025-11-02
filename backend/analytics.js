require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { ChartJSNodeCanvas } = require('chartjs-node-canvas');
const Database = require('./database');

class Analytics {
  constructor() {
    this.db = new Database();
    this.chartJSNodeCanvas = new ChartJSNodeCanvas({ 
      width: 800, 
      height: 600,
      backgroundColour: 'white'
    });
  }

  async generateAnalytics() {
    console.log('🔍 Generating analytics...\n');

    try {
      // 1. Total number of assets ever registered
      const totalAssets = await this.db.getTotalAssetsCount();
      console.log(`📊 Total Assets Registered: ${totalAssets}`);

      // 2. Total number of ownership transfers
      const totalTransfers = await this.db.getTotalTransfersCount();
      console.log(`🔄 Total Ownership Transfers: ${totalTransfers}`);

      // 3. Top 3 most active owners
      const topOwners = await this.db.getTopActiveOwners(3);
      console.log('\n👥 Top 3 Most Active Owners:');
      topOwners.forEach((owner, index) => {
        console.log(`   ${index + 1}. ${owner.owner_address.substring(0, 10)}... - ${owner.transfer_count} transfers`);
      });

      // 4. Activity by time period
      const activityByPeriod = await this.db.getActivityByTimePeriod();
      
      // Process activity data for visualization
      const activityMap = {};
      activityByPeriod.forEach(item => {
        if (!activityMap[item.date]) {
          activityMap[item.date] = { registrations: 0, transfers: 0 };
        }
        if (item.type === 'registration') {
          activityMap[item.date].registrations = item.count;
        } else {
          activityMap[item.date].transfers = item.count;
        }
      });

      // Get all assets and transfers for detailed analysis
      const allAssets = await this.db.getAllAssets();
      const allTransfers = await this.db.getAllTransfers ? await this.db.getAllTransfers() : [];

      // Calculate additional metrics
      const uniqueOwners = new Set(allAssets.map(a => a.owner_address)).size;
      const averageTransfersPerAsset = totalAssets > 0 ? (totalTransfers / totalAssets).toFixed(2) : 0;

      // Prepare analytics object
      const analytics = {
        summary: {
          totalAssetsRegistered: totalAssets,
          totalOwnershipTransfers: totalTransfers,
          uniqueOwners: uniqueOwners,
          averageTransfersPerAsset: parseFloat(averageTransfersPerAsset),
          generatedAt: new Date().toISOString()
        },
        topActiveOwners: topOwners.map((owner, index) => ({
          rank: index + 1,
          address: owner.owner_address,
          transferCount: owner.transfer_count
        })),
        activityByDate: Object.keys(activityMap).map(date => ({
          date,
          registrations: activityMap[date].registrations,
          transfers: activityMap[date].transfers,
          total: activityMap[date].registrations + activityMap[date].transfers
        })).sort((a, b) => a.date.localeCompare(b.date)),
        recentAssets: allAssets.slice(0, 10).map(asset => ({
          assetId: asset.asset_id,
          owner: asset.owner_address,
          description: asset.description,
          registrationDate: new Date(asset.registration_timestamp * 1000).toISOString()
        }))
      };

      // Export to JSON
      const jsonPath = path.join(__dirname, '..', 'analytics.json');
      fs.writeFileSync(jsonPath, JSON.stringify(analytics, null, 2));
      console.log(`\n✅ Analytics exported to ${jsonPath}`);

      // Generate Markdown summary
      await this.generateMarkdownSummary(analytics);

      // Generate charts
      await this.generateCharts(analytics);

      console.log('\n✅ Analytics generation completed!');
      
      return analytics;
    } catch (error) {
      console.error('Error generating analytics:', error);
      throw error;
    }
  }

  async generateMarkdownSummary(analytics) {
    const markdown = `# Asset Registry Analytics Report

**Generated:** ${new Date(analytics.summary.generatedAt).toLocaleString()}

---

## 📊 Summary Statistics

| Metric | Value |
|--------|-------|
| **Total Assets Registered** | ${analytics.summary.totalAssetsRegistered} |
| **Total Ownership Transfers** | ${analytics.summary.totalOwnershipTransfers} |
| **Unique Owners** | ${analytics.summary.uniqueOwners} |
| **Average Transfers per Asset** | ${analytics.summary.averageTransfersPerAsset} |

---

## 👥 Top 3 Most Active Owners

${analytics.topActiveOwners.map(owner => 
  `${owner.rank}. **${owner.address}**\n   - Transfer Count: ${owner.transferCount}`
).join('\n\n')}

---

## 📈 Activity Trends

### Daily Activity Summary

${analytics.activityByDate.length > 0 ? 
  analytics.activityByDate.map(day => 
    `- **${day.date}**: ${day.registrations} registrations, ${day.transfers} transfers (Total: ${day.total})`
  ).join('\n') : 
  'No activity data available'
}

---

## 🆕 Recent Assets

${analytics.recentAssets.length > 0 ?
  analytics.recentAssets.map(asset => 
    `### Asset #${asset.assetId}\n- **Description:** ${asset.description}\n- **Owner:** ${asset.owner}\n- **Registered:** ${new Date(asset.registrationDate).toLocaleString()}`
  ).join('\n\n') :
  'No assets registered yet'
}

---

## 📊 Visualizations

See the generated charts:
- \`activity_chart.png\` - Activity trends over time
- \`top_owners_chart.png\` - Top active owners comparison

---

## 🔍 Key Insights

${this.generateInsights(analytics)}

---

*This report was automatically generated by the Asset Registry Analytics System*
`;

    const mdPath = path.join(__dirname, '..', 'summary.md');
    fs.writeFileSync(mdPath, markdown);
    console.log(`✅ Markdown summary exported to ${mdPath}`);
  }

  generateInsights(analytics) {
    const insights = [];

    if (analytics.summary.totalAssetsRegistered === 0) {
      insights.push('- No assets have been registered yet.');
    } else {
      insights.push(`- A total of **${analytics.summary.totalAssetsRegistered}** assets have been registered on the platform.`);
    }

    if (analytics.summary.totalOwnershipTransfers === 0) {
      insights.push('- No ownership transfers have occurred yet.');
    } else {
      insights.push(`- There have been **${analytics.summary.totalOwnershipTransfers}** ownership transfers, indicating active asset trading.`);
    }

    if (analytics.summary.averageTransfersPerAsset > 2) {
      insights.push(`- High transfer activity with an average of **${analytics.summary.averageTransfersPerAsset}** transfers per asset.`);
    } else if (analytics.summary.averageTransfersPerAsset > 0) {
      insights.push(`- Moderate transfer activity with an average of **${analytics.summary.averageTransfersPerAsset}** transfers per asset.`);
    }

    if (analytics.topActiveOwners.length > 0) {
      const topOwner = analytics.topActiveOwners[0];
      insights.push(`- The most active participant is **${topOwner.address}** with **${topOwner.transferCount}** transfers.`);
    }

    if (analytics.summary.uniqueOwners > 0) {
      insights.push(`- **${analytics.summary.uniqueOwners}** unique addresses have participated in the asset registry.`);
    }

    return insights.join('\n');
  }

  async generateCharts(analytics) {
    try {
      // Chart 1: Activity over time (Line Chart)
      if (analytics.activityByDate.length > 0) {
        const dates = analytics.activityByDate.map(d => d.date);
        const registrations = analytics.activityByDate.map(d => d.registrations);
        const transfers = analytics.activityByDate.map(d => d.transfers);

        const activityConfig = {
          type: 'line',
          data: {
            labels: dates,
            datasets: [
              {
                label: 'Registrations',
                data: registrations,
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                tension: 0.1
              },
              {
                label: 'Transfers',
                data: transfers,
                borderColor: 'rgb(255, 99, 132)',
                backgroundColor: 'rgba(255, 99, 132, 0.2)',
                tension: 0.1
              }
            ]
          },
          options: {
            responsive: true,
            plugins: {
              title: {
                display: true,
                text: 'Asset Registry Activity Over Time',
                font: { size: 18 }
              },
              legend: {
                display: true,
                position: 'top'
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  stepSize: 1
                }
              }
            }
          }
        };

        const activityImage = await this.chartJSNodeCanvas.renderToBuffer(activityConfig);
        const activityPath = path.join(__dirname, '..', 'activity_chart.png');
        fs.writeFileSync(activityPath, activityImage);
        console.log(`✅ Activity chart saved to ${activityPath}`);
      }

      // Chart 2: Top owners (Bar Chart)
      if (analytics.topActiveOwners.length > 0) {
        const ownerLabels = analytics.topActiveOwners.map(o => 
          `${o.address.substring(0, 6)}...${o.address.substring(38)}`
        );
        const ownerCounts = analytics.topActiveOwners.map(o => o.transferCount);

        const ownersConfig = {
          type: 'bar',
          data: {
            labels: ownerLabels,
            datasets: [{
              label: 'Number of Transfers',
              data: ownerCounts,
              backgroundColor: [
                'rgba(255, 99, 132, 0.7)',
                'rgba(54, 162, 235, 0.7)',
                'rgba(255, 206, 86, 0.7)'
              ],
              borderColor: [
                'rgba(255, 99, 132, 1)',
                'rgba(54, 162, 235, 1)',
                'rgba(255, 206, 86, 1)'
              ],
              borderWidth: 2
            }]
          },
          options: {
            responsive: true,
            plugins: {
              title: {
                display: true,
                text: 'Top 3 Most Active Owners',
                font: { size: 18 }
              },
              legend: {
                display: false
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  stepSize: 1
                }
              }
            }
          }
        };

        const ownersImage = await this.chartJSNodeCanvas.renderToBuffer(ownersConfig);
        const ownersPath = path.join(__dirname, '..', 'top_owners_chart.png');
        fs.writeFileSync(ownersPath, ownersImage);
        console.log(`✅ Top owners chart saved to ${ownersPath}`);
      }

      // Chart 3: Asset vs Transfer Distribution (Pie Chart)
      if (analytics.summary.totalAssetsRegistered > 0 || analytics.summary.totalOwnershipTransfers > 0) {
        const pieConfig = {
          type: 'pie',
          data: {
            labels: ['Asset Registrations', 'Ownership Transfers'],
            datasets: [{
              data: [
                analytics.summary.totalAssetsRegistered,
                analytics.summary.totalOwnershipTransfers
              ],
              backgroundColor: [
                'rgba(75, 192, 192, 0.7)',
                'rgba(255, 99, 132, 0.7)'
              ],
              borderColor: [
                'rgba(75, 192, 192, 1)',
                'rgba(255, 99, 132, 1)'
              ],
              borderWidth: 2
            }]
          },
          options: {
            responsive: true,
            plugins: {
              title: {
                display: true,
                text: 'Event Distribution',
                font: { size: 18 }
              },
              legend: {
                display: true,
                position: 'bottom'
              }
            }
          }
        };

        const pieImage = await this.chartJSNodeCanvas.renderToBuffer(pieConfig);
        const piePath = path.join(__dirname, '..', 'distribution_chart.png');
        fs.writeFileSync(piePath, pieImage);
        console.log(`✅ Distribution chart saved to ${piePath}`);
      }

    } catch (error) {
      console.error('Error generating charts:', error);
      console.log('⚠️  Charts could not be generated, but analytics data is still available');
    }
  }

  async close() {
    await this.db.close();
  }
}

// Run analytics if called directly
if (require.main === module) {
  const analytics = new Analytics();
  
  analytics.generateAnalytics()
    .then(() => {
      console.log('\n🎉 All analytics generated successfully!');
      return analytics.close();
    })
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Fatal error:', error);
      analytics.close().then(() => process.exit(1));
    });
}

module.exports = Analytics;
